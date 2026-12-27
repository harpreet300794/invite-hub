import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import type { Server } from 'node:http';
import { PaymentGateway, PrismaClient, TemplateAvailability } from '@prisma/client';
import { resetEnvCacheForTests } from '../src/config/env';

/**
 * Phase 4d/4e End-to-End Integration Test
 *
 * Tests the complete current v6.1 workflow against the isolated local `invitehub_test` DB:
 * 1. Signup & invitation creation with `royal-jaipur`
 * 2. customFieldsJson & events save/load round-trip via PUT /api/host/invitations/:id
 * 3. Guest creation -> household code -> encrypted storage & magic link
 * 4. Paid checkout order + capture + publish (real pricing/entitlement flow)
 * 5. Public RSVP lookup + real server-signed form challenge RSVP submission
 * 6. Host RSVP dashboard & CSV export verification
 * 7. Public guestbook submission -> host moderation (APPROVED) -> public visibility
 * 8. Guest deletion & cleanup
 *
 * Strictly guarded to localhost only; never touches Supabase or production data.
 */

const THROWAWAY_ADMIN_URL = 'postgresql://wedding_admin:admin123@localhost:5432/wedding_saas';
const TEST_DB_NAME = 'invitehub_test';
const TEST_DB_URL =
  process.env.PHASE4DE_TEST_DATABASE_URL ||
  `postgresql://wedding_admin:admin123@localhost:5432/${TEST_DB_NAME}?schema=public`;

const STRONG_ACCESS = 'P4d4e_test_access_secret_key_with_more_than_32_characters_0123456789';
const STRONG_REFRESH = 'P4d4e_test_refresh_secret_key_with_more_than_32_characters_9876543210';
const TEST_PEPPER = 'test-household-code-pepper-for-e2e-test-do-not-use-in-production';
const TEST_ENCRYPTION_KEY = crypto.randomBytes(32).toString('base64');

let server: Server;
let baseUrl: string;
let prisma: PrismaClient;
let createCheckoutOrder: typeof import('../src/modules/checkout/checkoutService').createCheckoutOrder;
let captureAndSettleOrder: typeof import('../src/modules/checkout/checkoutService').captureAndSettleOrder;

function prepareIsolatedTestDatabase(): void {
  const parsed = new URL(TEST_DB_URL);
  if (parsed.hostname !== 'localhost' && parsed.hostname !== '127.0.0.1') {
    throw new Error(`REFUSING to run E2E test against non-local host: ${parsed.hostname}`);
  }
  const serverDir = path.resolve(__dirname, '..');
  const prismaBin = path.resolve(serverDir, '../node_modules/.bin/prisma');
  execFileSync('psql', [THROWAWAY_ADMIN_URL, '-c', `DROP DATABASE IF EXISTS ${TEST_DB_NAME} WITH (FORCE);`], {
    stdio: 'pipe',
  });
  execFileSync('psql', [THROWAWAY_ADMIN_URL, '-c', `CREATE DATABASE ${TEST_DB_NAME};`], {
    stdio: 'pipe',
  });
  execFileSync(prismaBin, ['migrate', 'deploy'], {
    cwd: serverDir,
    env: {
      ...process.env,
      DATABASE_URL: TEST_DB_URL,
      DIRECT_URL: TEST_DB_URL,
    },
    stdio: 'pipe',
  });
}

before(async () => {
  prepareIsolatedTestDatabase();

  process.env.NODE_ENV = 'test';
  process.env.SKIP_DOTENV = '1';
  process.env.ENABLE_EMAIL_VERIFICATION = 'false';
  process.env.DATABASE_URL = TEST_DB_URL;
  process.env.DIRECT_URL = TEST_DB_URL;
  process.env.JWT_SECRET = STRONG_ACCESS;
  process.env.JWT_REFRESH_SECRET = STRONG_REFRESH;
  process.env.CORS_ORIGIN = 'https://invitehub.example';
  process.env.HOUSEHOLD_CODE_PEPPER = TEST_PEPPER;
  process.env.HOUSEHOLD_CODE_ENCRYPTION_KEY = TEST_ENCRYPTION_KEY;
  process.env.HOUSEHOLD_CODE_KEY_VERSION = '1';
  resetEnvCacheForTests();

  const prismaMod = await import('../src/lib/prisma');
  prisma = prismaMod.prisma;

  // Seed minimal isolated catalog fixture (`HOST` role, `wedding` content type, `royal-jaipur` theme + INR pricing)
  await prisma.role.upsert({
    where: { key: 'HOST' },
    update: {},
    create: { key: 'HOST', name: 'Host', isSystem: true, isStaffRole: false },
  });
  const weddingCt = await prisma.contentType.upsert({
    where: { slug: 'wedding' },
    update: { isActive: true },
    create: { slug: 'wedding', name: 'Wedding', isActive: true },
  });
  await prisma.contentTypeVersion.upsert({
    where: { contentTypeId_schemaVersion: { contentTypeId: weddingCt.id, schemaVersion: 1 } },
    update: {},
    create: { contentTypeId: weddingCt.id, schemaVersion: 1, fieldsSnapshotJson: {} },
  });
  const arch = await prisma.templateArchetype.upsert({
    where: { componentKey: 'RoyalJaipurTemplate' },
    update: {},
    create: {
      componentKey: 'RoyalJaipurTemplate',
      displayName: 'Royal Jaipur',
      supportedSections: ['hero', 'welcome', 'story', 'events', 'rsvp', 'guestbook'],
    },
  });
  const archVer = await prisma.templateArchetypeVersion.upsert({
    where: { archetypeId_schemaVersion: { archetypeId: arch.id, schemaVersion: 1 } },
    update: {},
    create: {
      archetypeId: arch.id,
      schemaVersion: 1,
      supportedSections: ['hero', 'welcome', 'story', 'events', 'rsvp', 'guestbook'],
      tokenSchemaJson: {},
    },
  });
  await prisma.theme.upsert({
    where: { slug: 'royal-jaipur' },
    update: { availability: TemplateAvailability.AVAILABLE },
    create: {
      slug: 'royal-jaipur',
      name: 'Royal Jaipur (Master Wedding)',
      archetypeId: arch.id,
      archetypeSchemaVersion: archVer.schemaVersion,
      primaryContentTypeId: weddingCt.id,
      availability: TemplateAvailability.AVAILABLE,
      pricing: {
        create: { currency: 'INR', basePriceMinor: 99900, isActive: true },
      },
    },
  });

  const checkoutMod = await import('../src/modules/checkout/checkoutService');
  createCheckoutOrder = checkoutMod.createCheckoutOrder;
  captureAndSettleOrder = checkoutMod.captureAndSettleOrder;

  const { createApp } = await import('../src/index');
  const app = createApp();
  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (!addr || typeof addr === 'string') {
        throw new Error('Failed to bind test HTTP server');
      }
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise<void>((resolve, reject) => {
    if (!server) return resolve();
    server.close((err) => (err ? reject(err) : resolve()));
  });
  if (prisma) {
    await prisma.$disconnect();
  }
});

test('Phase 4d/4e E2E: customFieldsJson round-trip, guest -> household code -> paid publish -> RSVP -> CSV -> guestbook moderation', async () => {
  // 1. Signup
  const testEmail = `e2e-${Date.now()}@test.local`;
  const testPassword = 'SecurePass123!';

  const signupRes = await fetch(`${baseUrl}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: testEmail,
      password: testPassword,
      name: 'E2E Test User',
    }),
  });
  assert.equal(signupRes.ok, true, `Signup should succeed (got ${signupRes.status})`);
  const signupData = await signupRes.json();
  const accessToken = signupData.accessToken as string;
  const userId = signupData.user.id as string;
  assert.ok(accessToken, 'Access token should be provided');

  // Create invitation using seeded `royal-jaipur`
  const createRes = await fetch(`${baseUrl}/api/host/invitations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      title: 'E2E Test Wedding',
      themeId: 'royal-jaipur',
      occasionType: 'wedding',
    }),
  });
  assert.equal(createRes.ok, true, `Invitation creation should succeed (got ${createRes.status})`);
  const createData = await createRes.json();
  const invitationId = createData.invitation.id as string;
  const invitationSlug = createData.invitation.slug as string;
  assert.ok(invitationId, 'Invitation ID should be provided');

  // 2. Test customFieldsJson & events round-trip
  const customFieldsPayload = {
    settings: {
      language: 'en',
      theme_color: 'maroon-gold',
      timezone: 'Asia/Kolkata',
      music_url: 'https://example.com/music.mp3',
      music_autoplay: true,
    },
    hero: {
      partner1_name: 'Rajesh',
      partner2_name: 'Priya',
      wedding_date: '2027-03-15',
      wedding_city: 'Jaipur',
      hero_photo: 'https://example.com/couple.jpg',
      tagline: 'Two hearts, one soul',
      blessing_line: 'With the blessings of our families',
    },
    welcome: {
      welcome_title: 'Welcome to Our Wedding',
      welcome_message: 'Join us as we celebrate our union.',
    },
    story: {
      story_text: 'We met in college.\n\nIt was love at first sight.',
      milestones: [
        { label: 'First Meeting', date: '2020-01-15', description: 'College cafeteria' },
      ],
    },
    visible_sections: {
      welcome: true,
      story: true,
      events: true,
      gallery: false,
      video: false,
    },
  };

  const updateRes = await fetch(`${baseUrl}/api/host/invitations/${invitationId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      title: 'E2E Test Wedding Updated',
      customFieldsJson: customFieldsPayload,
      events: [
        {
          name: 'Wedding Ceremony',
          eventDate: '2027-03-15',
          startTime: '18:00',
          venueName: 'Royal Palace',
          venueAddress: 'Jaipur, Rajasthan',
          showEvent: true,
          rsvpRequiredForEvent: true,
        },
      ],
    }),
  });
  assert.equal(updateRes.ok, true, `Invitation update should succeed (got ${updateRes.status})`);
  const updateData = await updateRes.json();
  assert.equal(updateData.success, true);

  const loadRes = await fetch(`${baseUrl}/api/host/invitations/${invitationId}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  assert.equal(loadRes.ok, true);
  const loadData = await loadRes.json();
  assert.equal(loadData.invitation.customFieldsJson.hero.partner1_name, 'Rajesh');
  assert.equal(loadData.invitation.customFieldsJson.hero.partner2_name, 'Priya');
  assert.equal(loadData.invitation.customFieldsJson.settings.theme_color, 'maroon-gold');
  assert.equal(
    loadData.invitation.customFieldsJson.story.story_text,
    'We met in college.\n\nIt was love at first sight.'
  );
  assert.equal(loadData.invitation.customFieldsJson.visible_sections.welcome, true);
  assert.equal(loadData.invitation.events.length, 1);
  assert.equal(loadData.invitation.events[0].name, 'Wedding Ceremony');
  const eventId = loadData.invitation.events[0].id as string;

  // 3. Create guest party & verify encrypted round-trip
  const guestRes = await fetch(`${baseUrl}/api/host/invitations/${invitationId}/guests`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      householdName: 'The Sharma Family',
      maxGuests: 4,
    }),
  });
  assert.equal(guestRes.ok, true, `Guest creation should succeed (got ${guestRes.status})`);
  const guestData = await guestRes.json();
  const guestId = guestData.guest.id as string;
  const householdCode = guestData.plainCode as string;
  const magicLink = guestData.magicLink as string;
  assert.match(householdCode, /^[A-Z0-9]{4}-[A-Z0-9]{4}$/);
  assert.match(magicLink, /\?guest=/);

  const guestsListRes = await fetch(`${baseUrl}/api/host/invitations/${invitationId}/guests`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  assert.equal(guestsListRes.ok, true);
  const guestsList = await guestsListRes.json();
  assert.equal(guestsList.guests.length, 1);
  assert.equal(guestsList.guests[0].householdName, 'The Sharma Family');
  assert.equal(guestsList.guests[0].plainCode, householdCode);

  // 4. Paid order + capture + publish (real commercial flow)
  const theme = await prisma.theme.findUniqueOrThrow({ where: { slug: 'royal-jaipur' } });
  const createdOrder = await createCheckoutOrder(prisma, {
    userId,
    invitationId,
    themeId: theme.id,
    currency: 'INR',
    gateway: PaymentGateway.RAZORPAY,
    idempotencyKey: `e2e-order-${crypto.randomUUID()}`,
  });
  const payment = createdOrder.order.payments[0];
  await captureAndSettleOrder(prisma, {
    paymentId: payment.id,
    gatewayPaymentId: `pay_e2e_${crypto.randomBytes(4).toString('hex')}`,
    gatewayOrderId: `order_e2e_${crypto.randomBytes(4).toString('hex')}`,
    signatureVerified: true,
    rawGatewayMetaJson: {},
  });

  const publishRes = await fetch(`${baseUrl}/api/host/invitations/${invitationId}/publish`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ themeId: theme.id }),
  });
  assert.equal(publishRes.ok, true, `Publish should succeed (got ${publishRes.status})`);

  // 5. Fetch live invitation & real server-signed form challenge token
  const publicBeforeRes = await fetch(`${baseUrl}/api/public/invitations/${invitationSlug}`);
  assert.equal(publicBeforeRes.ok, true);
  const publicBefore = await publicBeforeRes.json();
  const formToken = publicBefore.formChallengeToken as string;
  assert.ok(formToken, 'Expected real server-signed formChallengeToken');
  await new Promise((r) => setTimeout(r, 2100));

  // 6. Public RSVP lookup using household code
  const rsvpLookupRes = await fetch(`${baseUrl}/api/public/invitations/${invitationSlug}/rsvp/lookup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: householdCode }),
  });
  assert.equal(rsvpLookupRes.ok, true, `RSVP lookup should succeed (got ${rsvpLookupRes.status})`);
  const rsvpLookupData = await rsvpLookupRes.json();
  assert.equal(rsvpLookupData.household.id, guestId);
  assert.equal(rsvpLookupData.household.maxGuests, 4);

  // 7. Submit RSVP using real _formToken and household code
  const rsvpSubmitRes = await fetch(`${baseUrl}/api/public/invitations/${invitationSlug}/rsvp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      code: householdCode,
      guestName: 'The Sharma Family',
      isAttending: true,
      attendeeCount: 3,
      mealPreference: 'Vegetarian',
      accommodationNeeded: false,
      message: 'Looking forward to celebrating with you!',
      eventAttendance: [{ eventId, isAttending: true, attendingCount: 3 }],
      _formToken: formToken,
    }),
  });
  assert.equal(rsvpSubmitRes.ok, true, `RSVP submission should succeed (got ${rsvpSubmitRes.status})`);
  const rsvpSubmitData = await rsvpSubmitRes.json();
  assert.equal(rsvpSubmitData.success, true);

  // 8. Verify host RSVP dashboard
  const rsvpsRes = await fetch(`${baseUrl}/api/host/invitations/${invitationId}/rsvps`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  assert.equal(rsvpsRes.ok, true);
  const rsvpsData = await rsvpsRes.json();
  assert.equal(rsvpsData.summary.attendingHeads, 3);
  assert.equal(rsvpsData.responses.length, 1);
  assert.equal(rsvpsData.responses[0].totalAttendingCount, 3);
  assert.equal(rsvpsData.responses[0].mealPreference, 'Vegetarian');
  assert.equal(rsvpsData.responses[0].isAttending, true);

  // 9. Verify CSV export
  const csvRes = await fetch(`${baseUrl}/api/host/invitations/${invitationId}/rsvps/export`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  assert.equal(csvRes.ok, true);
  const csvText = await csvRes.text();
  assert.match(csvText, /Household Name/);
  assert.match(csvText, /The Sharma Family/);
  assert.match(csvText, /Vegetarian/);

  // 10. Submit guestbook wish with real formToken
  const wishRes = await fetch(`${baseUrl}/api/public/invitations/${invitationSlug}/guestbook`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Amit Sharma',
      relation: 'Friend',
      message: 'Wishing you both a lifetime of happiness!',
      _formToken: formToken,
    }),
  });
  assert.equal(wishRes.ok, true, `Guestbook submit should succeed (got ${wishRes.status})`);
  const wishData = await wishRes.json();
  assert.equal(wishData.wish.status, 'PENDING');

  // 11. Host loads queue & approves wish
  const guestbookRes = await fetch(`${baseUrl}/api/host/invitations/${invitationId}/guestbook`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  assert.equal(guestbookRes.ok, true);
  const guestbookData = await guestbookRes.json();
  assert.equal(guestbookData.wishes.length, 1);
  assert.equal(guestbookData.wishes[0].authorName, 'Amit Sharma');

  const approveRes = await fetch(
    `${baseUrl}/api/host/invitations/${invitationId}/guestbook/${guestbookData.wishes[0].id}`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ status: 'APPROVED' }),
    }
  );
  assert.equal(approveRes.ok, true, `Wish approval should succeed (got ${approveRes.status})`);

  // 12. Verify approved wish is visible publicly
  const publicAfterRes = await fetch(`${baseUrl}/api/public/invitations/${invitationSlug}`);
  assert.equal(publicAfterRes.ok, true);
  const publicAfter = await publicAfterRes.json();
  assert.equal(publicAfter.invitation.guestbookWishes.length, 1);
  assert.equal(publicAfter.invitation.guestbookWishes[0].name, 'Amit Sharma');

  // 13. Delete guest
  const deleteGuestRes = await fetch(`${baseUrl}/api/host/invitations/${invitationId}/guests/${guestId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  assert.equal(deleteGuestRes.ok, true);
});
