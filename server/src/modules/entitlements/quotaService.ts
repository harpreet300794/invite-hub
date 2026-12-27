import { EntitlementStatus, InvitationStatus, OrderStatus, Prisma } from '@prisma/client';
import {
  DEFAULT_INVITATION_QUOTAS,
  getEffectiveQuotasForOccasion,
  type InvitationQuotas,
} from '@invitehub/shared';
import { DomainError } from '../common/errors';
import { DbClient, getPlatformSetting } from '../common/locks';

export interface BrandingPolicy {
  brandName: string;
  requirePaidRemoval: boolean;
}

export interface PublishingPolicy {
  validityDays: number;
  postEventLiveDays: number;
  retentionGraceDays: number;
}

/**
 * Resolve the single standard invitation quota set from `PlatformSetting['quotas.standard']`.
 * No free-tier or price-based quota derivation is permitted.
 */
export async function getQuotas(
  db: DbClient,
  invitation?: {
    id?: string;
    occasionType?: string | null;
    eventType?: string | null;
    contentType?: { slug?: string | null } | null;
  } | null
): Promise<InvitationQuotas> {
  const configured = await getPlatformSetting<Partial<InvitationQuotas> | null>(
    db,
    'quotas.standard',
    null
  );
  const baseQuotas: InvitationQuotas =
    !configured || typeof configured !== 'object'
      ? { ...DEFAULT_INVITATION_QUOTAS }
      : { ...DEFAULT_INVITATION_QUOTAS, ...configured };
  const occasion =
    invitation?.contentType?.slug ?? invitation?.occasionType ?? invitation?.eventType ?? null;
  return getEffectiveQuotasForOccasion(baseQuotas, occasion);
}

/** Resolve configurable platform brand name and branding removal policy. */
export async function getBrandingPolicy(db: DbClient): Promise<BrandingPolicy> {
  const [brandName, requirePaidRemoval] = await Promise.all([
    getPlatformSetting<string>(db, 'platform.brand_name', 'The Invite Studio'),
    getPlatformSetting<boolean>(db, 'branding.require_paid_removal', false),
  ]);
  return {
    brandName: (brandName || 'The Invite Studio').trim() || 'The Invite Studio',
    requirePaidRemoval: Boolean(requirePaidRemoval),
  };
}

/** Resolve published invitation lifetime (default 60d from purchase), post-event live cap (default 7d), and retention grace settings. */
export async function getPublishingPolicy(db: DbClient): Promise<PublishingPolicy> {
  const [validityDays, postEventLiveDays, retentionGraceDays] = await Promise.all([
    getPlatformSetting<number>(db, 'publishing.validity_days', 60),
    getPlatformSetting<number>(db, 'publishing.post_event_live_days', 7),
    getPlatformSetting<number>(db, 'publishing.retention_grace_days', 90),
  ]);
  return {
    validityDays: Number.isInteger(validityDays) && validityDays >= 7 ? validityDays : 60,
    postEventLiveDays: Number.isInteger(postEventLiveDays) && postEventLiveDays >= 7 ? postEventLiveDays : 7,
    retentionGraceDays: Number.isInteger(retentionGraceDays) && retentionGraceDays >= 7 ? retentionGraceDays : 90,
  };
}

/**
 * Published validity formula:
 * `expiresAt = min(baseDate + validity_days, lastEventDate + post_event_live_days)` (whichever comes first).
 * For renewals after an event has already passed beyond `post_event_live_days`, falls back to `baseDate + validity_days`
 * so a paid renewal is never immediately expired.
 * `retentionUntil = expiresAt + retention_grace_days`.
 */
export function computePublishedExpiryDates(
  baseDate: Date,
  events: ReadonlyArray<{ eventDate: Date | string; showEvent?: boolean }>,
  policy: PublishingPolicy,
  options?: { isRenewal?: boolean }
): { expiresAt: Date; retentionUntil: Date } {
  const baseValidUntil = new Date(baseDate.getTime() + policy.validityDays * 86_400_000);
  const visible = events.filter((ev) => ev.showEvent !== false);
  const lastEventDate = (visible.length > 0 ? visible : events).reduce<Date | null>((latest, ev) => {
    const d = ev.eventDate instanceof Date ? ev.eventDate : new Date(ev.eventDate);
    if (Number.isNaN(d.getTime())) return latest;
    return !latest || d.getTime() > latest.getTime() ? d : latest;
  }, null);
  const postEventCutoff = lastEventDate
    ? new Date(lastEventDate.getTime() + policy.postEventLiveDays * 86_400_000)
    : baseValidUntil;
  const effectivePostEvent =
    options?.isRenewal && postEventCutoff.getTime() <= baseDate.getTime()
      ? baseValidUntil
      : postEventCutoff;
  const expiresAt = effectivePostEvent.getTime() < baseValidUntil.getTime() ? effectivePostEvent : baseValidUntil;
  const retentionUntil = new Date(expiresAt.getTime() + policy.retentionGraceDays * 86_400_000);
  return { expiresAt, retentionUntil };
}

/** Check whether an invitation's published validity window has lapsed. */
export function isInvitationExpired(
  invitation: { status: InvitationStatus; expiresAt: Date | null },
  now: Date = new Date()
): boolean {
  if (invitation.status === InvitationStatus.EXPIRED) {
    return true;
  }
  return Boolean(invitation.expiresAt && invitation.expiresAt.getTime() <= now.getTime());
}

/**
 * Verify server-side publish gate:
 * - Active non-revoked entitlement for `draftThemeId` backed by a PAID order (or ADMIN_COMP)
 * - Published validity not expired
 * - Min 1 visible event (`showEvent = true`) and within standard quotas
 * - Gate consistency (`PASSCODE_PROTECTED` needs passcodeHash; `GUEST_TOKEN_ONLY` needs >= 1 GuestParty)
 */
export async function verifyAndPreparePublish(
  tx: Prisma.TransactionClient,
  invitationId: string,
  now: Date = new Date()
) {
  const invitation = await tx.invitation.findFirst({
    where: { id: invitationId, deletedAt: null },
    include: {
      contentType: { select: { slug: true } },
      events: { orderBy: { orderIndex: 'asc' } },
      _count: { select: { guestParties: true } },
    },
  });

  if (!invitation) {
    throw new DomainError(404, 'INVITATION_NOT_FOUND', 'Invitation not found');
  }

  const [quotas, policy] = await Promise.all([
    getQuotas(tx, invitation),
    getPublishingPolicy(tx),
  ]);

  if (invitation.status === InvitationStatus.TAKEN_DOWN_BY_ADMIN) {
    throw new DomainError(403, 'TAKEN_DOWN_BY_ADMIN', 'This invitation was moderated by platform admins and cannot be published.');
  }

  if (isInvitationExpired({ status: invitation.status, expiresAt: invitation.expiresAt }, now)) {
    throw new DomainError(402, 'INVITATION_EXPIRED', 'This invitation validity period has expired. Please renew before republishing.');
  }

  const visibleEvents = invitation.events.filter((ev) => ev.showEvent !== false);
  if (visibleEvents.length < 1) {
    throw new DomainError(422, 'MIN_VISIBLE_EVENTS_REQUIRED', 'At least 1 visible event is required to publish.');
  }
  if (invitation.events.length > quotas.maxEvents) {
    throw new DomainError(422, 'QUOTA_EXCEEDED', `Maximum ${quotas.maxEvents} events allowed per invitation.`);
  }

  if (invitation.visibilityMode === 'PASSCODE_PROTECTED' && !invitation.passcodeHash) {
    throw new DomainError(422, 'PASSCODE_REQUIRED', 'Set an invitation passcode before publishing in password mode.');
  }
  if (invitation.visibilityMode === 'GUEST_TOKEN_ONLY' && invitation._count.guestParties < 1) {
    throw new DomainError(422, 'HOUSEHOLDS_REQUIRED', 'Add at least 1 guest household before publishing in invite-code-only mode.');
  }

  const activeEntitlement = await tx.invitationEntitlement.findFirst({
    where: {
      invitationId,
      themeId: invitation.draftThemeId,
      status: EntitlementStatus.ACTIVE,
    },
    include: {
      orderItem: {
        include: {
          order: { select: { id: true, status: true, paidAt: true } },
        },
      },
    },
  });

  if (!activeEntitlement) {
    throw new DomainError(402, 'ENTITLEMENT_REQUIRED', 'Complete payment for this invitation design before publishing.');
  }

  const hasDirectPaidOrder = activeEntitlement.orderItem?.order?.status === OrderStatus.PAID;
  const hasPaidInvitationOrder =
    hasDirectPaidOrder ||
    (await tx.order.count({
      where: {
        invitationId,
        status: OrderStatus.PAID,
      },
    })) > 0;

  if (!hasPaidInvitationOrder) {
    if (activeEntitlement.sourceType !== 'ADMIN_COMP') {
      throw new DomainError(
        402,
        'PAID_ORDER_REQUIRED',
        'An active PAID order is required to publish this invitation.'
      );
    }
    const compAuditCount = await tx.auditLog.count({
      where: {
        resourceId: activeEntitlement.id,
        action: { in: ['ADMIN_COMP_GRANTED', 'ENTITLEMENT_ADJUSTED'] },
      },
    });
    if (compAuditCount < 1) {
      throw new DomainError(
        403,
        'COMP_AUDIT_REQUIRED',
        'Admin complimentary entitlements must have a recorded audit log entry before publishing.'
      );
    }
  }

  const latestPaidOrder =
    !activeEntitlement.orderItem?.order?.paidAt && typeof tx.order?.findFirst === 'function'
      ? await tx.order.findFirst({
          where: { invitationId, status: OrderStatus.PAID },
          orderBy: { paidAt: 'desc' },
          select: { paidAt: true },
        })
      : null;
  const baseDate =
    activeEntitlement.orderItem?.order?.paidAt ||
    latestPaidOrder?.paidAt ||
    invitation.publishedAt ||
    now;
  const computed = computePublishedExpiryDates(baseDate, visibleEvents, policy);
  const expiresAt = computed.expiresAt;
  const retentionUntil = computed.retentionUntil;

  return {
    invitation,
    activeEntitlement,
    expiresAt,
    retentionUntil,
    quotas,
  };
}

