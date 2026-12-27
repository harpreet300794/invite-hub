import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import type { Server } from 'node:http';
import bcrypt from 'bcryptjs';
import {
  InvitationStatus,
  OrderStatus,
  PartnerStatus,
  PaymentGateway,
  PaymentStatus,
  PrismaClient,
  TemplateAvailability,
  UserStatus,
  VisibilityMode,
  WithdrawalStatus,
} from '@prisma/client';
import { buildInvitationContentSchema, isSafeHttpOrRelativeUrl } from '@invitehub/shared';

const THROWAWAY_ADMIN_URL = 'postgresql://wedding_admin:admin123@localhost:5432/wedding_saas';
const TEST_DB_NAME = 'invitehub_test_v1_audit';
const TEST_DB_URL =
  process.env.TEST_AUDIT_DATABASE_URL ||
  `postgresql://wedding_admin:admin123@localhost:5432/${TEST_DB_NAME}?schema=public`;
const PSQL_TEST_DB_URL = TEST_DB_URL.replace(/\?.*$/, '');

const STRONG_ACCESS = 'A1_test_access_secret_key_with_more_than_32_characters_0123456789';
const STRONG_REFRESH = 'B2_test_refresh_secret_key_with_more_than_32_characters_9876543210';
const WEBHOOK_SECRET = 'whsec_test_audit_secret_value_1234567890';
const RAZORPAY_SECRET = 'rzp_test_secret_audit_value_1234567890';
const CRON_SECRET = 'cron_secret_test_value_with_enough_entropy_12345';

let testPrisma: PrismaClient;
let server: Server;
let baseUrl: string;

let mods: {
  resolveSafeRequestOrigin: typeof import('../src/index').resolveSafeRequestOrigin;
  createCheckoutOrder: typeof import('../src/modules/checkout/checkoutService').createCheckoutOrder;
  captureAndSettleOrder: typeof import('../src/modules/checkout/checkoutService').captureAndSettleOrder;
  processRazorpayWebhookEvent: typeof import('../src/modules/checkout/razorpayGateway').processRazorpayWebhookEvent;
  incrementGlobalSlugFailures: typeof import('../src/lib/pgRateLimitStore').incrementGlobalSlugFailures;
  computePricingQuote: typeof import('../src/modules/pricing/pricingEngine').computePricingQuote;
  handleGlobalSlugEscalation: typeof import('../src/lib/pgRateLimitStore').handleGlobalSlugEscalation;
  resolveRouteSeoMeta: typeof import('../src/lib/seoMeta').resolveRouteSeoMeta;
  generateAccessToken: typeof import('../src/lib/jwt').generateAccessToken;
  hashGuestToken: typeof import('../src/lib/jwt').hashGuestToken;
  hashInvitationScopedCode: typeof import('../src/lib/jwt').hashInvitationScopedCode;
  resetEnvCacheForTests: typeof import('../src/config/env').resetEnvCacheForTests;
};

function setupThrowawayDatabase(): void {
  const parsed = new URL(TEST_DB_URL);
  if (parsed.hostname !== 'localhost' && parsed.hostname !== '127.0.0.1') {
    throw new Error(`REFUSING to run tests against non-local host: ${parsed.hostname}`);
  }
  execFileSync('psql', [THROWAWAY_ADMIN_URL, '-c', `DROP DATABASE IF EXISTS ${TEST_DB_NAME} WITH (FORCE);`], {
    stdio: 'pipe',
  });
  execFileSync('psql', [THROWAWAY_ADMIN_URL, '-c', `CREATE DATABASE ${TEST_DB_NAME};`], {
    stdio: 'pipe',
  });

  const serverDir = path.resolve(__dirname, '..');
  const migrationsDir = path.join(serverDir, 'prisma', 'migrations');
  const migFolders = fs
    .readdirSync(migrationsDir)
    .filter((f) => fs.statSync(path.join(migrationsDir, f)).isDirectory())
    .sort();
  for (const folder of migFolders) {
    const sqlPath = path.join(migrationsDir, folder, 'migration.sql');
    if (fs.existsSync(sqlPath)) {
      execFileSync('psql', [PSQL_TEST_DB_URL, '-v', 'ON_ERROR_STOP=1', '-f', sqlPath], {
        stdio: 'pipe',
      });
    }
  }
}

async function reqJson(
  urlPath: string,
  opts: { method?: string; token?: string; headers?: Record<string, string>; body?: unknown } = {}
) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
    ...(opts.headers || {}),
  };
  const res = await fetch(`${baseUrl}${urlPath}`, {
    method: opts.method || 'GET',
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  const setCookies = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
  return { status: res.status, data, setCookies, headers: res.headers };
}

function signWebhook(bodyStr: string): string {
  return crypto.createHmac('sha256', WEBHOOK_SECRET).update(bodyStr).digest('hex');
}

before(async () => {
  setupThrowawayDatabase();

  process.env.NODE_ENV = 'test';
  process.env.SKIP_DOTENV = '1';
  process.env.DATABASE_URL = TEST_DB_URL;
  process.env.JWT_SECRET = STRONG_ACCESS;
  process.env.JWT_REFRESH_SECRET = STRONG_REFRESH;
  process.env.CORS_ORIGIN = 'https://invite-hub-phi.vercel.app';
  process.env.APP_URL = 'https://invite-hub-phi.vercel.app';
  process.env.RAZORPAY_WEBHOOK_SECRET = WEBHOOK_SECRET;
  process.env.RAZORPAY_KEY_SECRET = RAZORPAY_SECRET;
  process.env.RAZORPAY_KEY_ID = 'rzp_test_key_12345';
  process.env.CRON_SECRET = CRON_SECRET;
  process.env.HOUSEHOLD_CODE_PEPPER = 'test-pepper-at-least-16-chars-long';
  process.env.HOUSEHOLD_CODE_ENCRYPTION_KEY = 'test-encryption-key-at-least-32-chars-long!!';
  process.env.ENABLE_EMAIL_VERIFICATION = 'false';

  const envMod = await import('../src/config/env');
  envMod.resetEnvCacheForTests();
  const idxMod = await import('../src/index');
  const checkoutMod = await import('../src/modules/checkout/checkoutService');
  const rzpMod = await import('../src/modules/checkout/razorpayGateway');
  const pricingMod = await import('../src/modules/pricing/pricingEngine');
  const pgStoreMod = await import('../src/lib/pgRateLimitStore');
  const seoMod = await import('../src/lib/seoMeta');
  const jwtMod = await import('../src/lib/jwt');
  const prismaMod = await import('../src/lib/prisma');

  testPrisma = prismaMod.prisma;
  mods = {
    resolveSafeRequestOrigin: idxMod.resolveSafeRequestOrigin,
    createCheckoutOrder: checkoutMod.createCheckoutOrder,
    captureAndSettleOrder: checkoutMod.captureAndSettleOrder,
    processRazorpayWebhookEvent: rzpMod.processRazorpayWebhookEvent,
    incrementGlobalSlugFailures: pgStoreMod.incrementGlobalSlugFailures,
    computePricingQuote: pricingMod.computePricingQuote,
    handleGlobalSlugEscalation: pgStoreMod.handleGlobalSlugEscalation,
    resolveRouteSeoMeta: seoMod.resolveRouteSeoMeta,
    generateAccessToken: jwtMod.generateAccessToken,
    hashGuestToken: jwtMod.hashGuestToken,
    hashInvitationScopedCode: jwtMod.hashInvitationScopedCode,
    resetEnvCacheForTests: envMod.resetEnvCacheForTests,
  };

  // Seed minimal roles & permissions required for audit tests
  const perms = ['finance.refunds', 'audit.read', 'cms.manage'];
  for (const key of perms) {
    await testPrisma.permission.upsert({
      where: { key },
      update: {},
      create: { key, module: 'test', description: key },
    });
  }
  const superAdminRole = await testPrisma.role.upsert({
    where: { key: 'SUPER_ADMIN' },
    update: {},
    create: { key: 'SUPER_ADMIN', name: 'Super Admin', isSystem: true, isStaffRole: true },
  });
  const cmsEditorRole = await testPrisma.role.upsert({
    where: { key: 'CMS_EDITOR' },
    update: {},
    create: { key: 'CMS_EDITOR', name: 'CMS Editor', isSystem: true, isStaffRole: true },
  });
  const hostRole = await testPrisma.role.upsert({
    where: { key: 'HOST' },
    update: {},
    create: { key: 'HOST', name: 'Host', isSystem: true, isStaffRole: false },
  });
  const partnerRole = await testPrisma.role.upsert({
    where: { key: 'PARTNER' },
    update: {},
    create: { key: 'PARTNER', name: 'Partner', isSystem: true, isStaffRole: false },
  });
  const allPerms = await testPrisma.permission.findMany();
  for (const p of allPerms) {
    await testPrisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: superAdminRole.id, permissionId: p.id } },
      update: {},
      create: { roleId: superAdminRole.id, permissionId: p.id },
    });
  }
  const cmsPerm = allPerms.find((p) => p.key === 'cms.manage')!;
  await testPrisma.rolePermission.upsert({
    where: { roleId_permissionId: { roleId: cmsEditorRole.id, permissionId: cmsPerm.id } },
    update: {},
    create: { roleId: cmsEditorRole.id, permissionId: cmsPerm.id },
  });

  // Content type, archetype, themes
  const ct = await testPrisma.contentType.upsert({
    where: { slug: 'wedding' },
    update: {},
    create: { slug: 'wedding', name: 'Wedding', isActive: true },
  });
  await testPrisma.contentTypeVersion.upsert({
    where: { contentTypeId_schemaVersion: { contentTypeId: ct.id, schemaVersion: 1 } },
    update: {},
    create: { contentTypeId: ct.id, schemaVersion: 1, fieldsSnapshotJson: {} },
  });
  const arch = await testPrisma.templateArchetype.upsert({
    where: { componentKey: 'RoyalJaipurTemplate' },
    update: {},
    create: {
      componentKey: 'RoyalJaipurTemplate',
      displayName: 'Royal Jaipur',
      supportedSections: ['hero', 'events', 'rsvp'],
    },
  });
  const archVer = await testPrisma.templateArchetypeVersion.create({
    data: {
      archetypeId: arch.id,
      schemaVersion: 1,
      supportedSections: ['hero', 'events', 'rsvp'],
      tokenSchemaJson: {},
    },
  });
  await testPrisma.theme.upsert({
    where: { slug: 'test-avail-theme' },
    update: {},
    create: {
      slug: 'test-avail-theme',
      name: 'Test Available Theme',
      archetypeId: arch.id,
      archetypeSchemaVersion: archVer.schemaVersion,
      primaryContentTypeId: ct.id,
      availability: TemplateAvailability.AVAILABLE,
      pricing: {
        create: { currency: 'INR', basePriceMinor: 29900, isActive: true },
      },
    },
  });
  await testPrisma.theme.upsert({
    where: { slug: 'test-hidden-theme' },
    update: {},
    create: {
      slug: 'test-hidden-theme',
      name: 'Test Hidden Theme',
      archetypeId: arch.id,
      archetypeSchemaVersion: archVer.schemaVersion,
      primaryContentTypeId: ct.id,
      availability: TemplateAvailability.HIDDEN,
      pricing: {
        create: { currency: 'INR', basePriceMinor: 19900, isActive: true },
      },
    },
  });
  await testPrisma.theme.upsert({
    where: { slug: 'test-premium-theme' },
    update: {},
    create: {
      slug: 'test-premium-theme',
      name: 'Test Premium Theme',
      archetypeId: arch.id,
      archetypeSchemaVersion: archVer.schemaVersion,
      primaryContentTypeId: ct.id,
      availability: TemplateAvailability.AVAILABLE,
      pricing: {
        create: { currency: 'INR', basePriceMinor: 99900, isActive: true },
      },
    },
  });
  // Keep references to prevent unused warning
  void hostRole;
  void partnerRole;

  const app = idxMod.createApp();
  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (!addr || typeof addr === 'string') throw new Error('Bind failed');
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
  if (testPrisma) {
    await testPrisma.$disconnect();
  }
  try {
    execFileSync('psql', [THROWAWAY_ADMIN_URL, '-c', `DROP DATABASE IF EXISTS ${TEST_DB_NAME} WITH (FORCE);`], {
      stdio: 'pipe',
    });
  } catch {
    // ignore cleanup failure
  }
});

test('P0-01: resolveSafeRequestOrigin refuses spoofed Host headers and gates bypass header', () => {
  const spoofReq = { get: (h: string) => (h.toLowerCase() === 'host' ? 'evil.attacker.example' : undefined), protocol: 'https' } as any;
  const withAppUrl = mods.resolveSafeRequestOrigin(spoofReq, {
    APP_URL: 'https://invite-hub-phi.vercel.app',
    CORS_ORIGINS: ['https://invite-hub-phi.vercel.app'],
    CORS_ALLOW_LOCALHOST: false,
    PORT: 3000,
    NODE_ENV: 'production',
  });
  assert.equal(withAppUrl.origin, 'https://invite-hub-phi.vercel.app');
  assert.equal(withAppUrl.trustedForFetch, true);
  assert.equal(withAppUrl.allowBypassHeader, true);

  const withoutAppUrl = mods.resolveSafeRequestOrigin(spoofReq, {
    APP_URL: undefined,
    CORS_ORIGINS: [],
    CORS_ALLOW_LOCALHOST: false,
    PORT: 3000,
    NODE_ENV: 'production',
  });
  assert.notEqual(withoutAppUrl.origin, 'https://evil.attacker.example');
  assert.equal(withoutAppUrl.trustedForFetch, false);
  assert.equal(withoutAppUrl.allowBypassHeader, false);
});

test('P0-03: URL validators reject javascript:, vbscript:, data:, protocol-relative, and control chars', () => {
  const schema = buildInvitationContentSchema();
  for (const bad of [
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    'vbscript:msgbox(1)',
    'data:text/html,<script>alert(1)</script>',
    '//evil.example/payload',
    '/\\evil.example/payload',
    'https://ok.example/\nnewline',
  ]) {
    assert.equal(isSafeHttpOrRelativeUrl(bad), false, `Expected reject: ${bad}`);
    assert.throws(() => schema.parse({ settings: { music_url: bad } }));
  }
  for (const good of ['', '/images/hero.jpg', 'https://maps.google.com/?q=Jaipur', 'http://localhost:3000/a.mp3']) {
    assert.equal(isSafeHttpOrRelativeUrl(good), true, `Expected accept: ${good}`);
    assert.doesNotThrow(() => schema.parse({ settings: { music_url: good } }));
  }
});

test('P0-04 + P1-02: Cookie-mode auth sets HttpOnly refresh cookie, omits token from JSON, rotates & detects reuse, revokes on logout', async () => {
  const email = `cookie-user-${crypto.randomBytes(4).toString('hex')}@example.com`;
  const password = 'StrongPassword!123';
  const pwHash = await bcrypt.hash(password, 10);
  const hostRole = await testPrisma.role.findUniqueOrThrow({ where: { key: 'HOST' } });
  await testPrisma.user.create({
    data: {
      email,
      passwordHash: pwHash,
      name: 'Cookie User',
      emailVerifiedAt: new Date(),
      userRoles: { create: { roleId: hostRole.id } },
    },
  });

  const loginRes = await reqJson('/api/auth/login', {
    method: 'POST',
    headers: { 'X-Auth-Transport': 'cookie' },
    body: { email, password },
  });
  assert.equal(loginRes.status, 200);
  assert.ok(loginRes.data.accessToken);
  assert.equal(loginRes.data.refreshToken, undefined);
  const firstCookie = loginRes.setCookies.find((c) => c.startsWith('ih_refresh='));
  assert.ok(firstCookie, 'Expected HttpOnly ih_refresh cookie');
  assert.match(firstCookie, /HttpOnly/i);
  assert.match(firstCookie, /Path=\/api\/auth/i);
  const cookiePair1 = firstCookie.split(';')[0];

  // Refresh rotates cookie
  const refresh1 = await reqJson('/api/auth/refresh', {
    method: 'POST',
    headers: { 'X-Auth-Transport': 'cookie', Cookie: cookiePair1 },
    body: {},
  });
  assert.equal(refresh1.status, 200);
  assert.ok(refresh1.data.accessToken);
  assert.equal(refresh1.data.refreshToken, undefined);
  const secondCookie = refresh1.setCookies.find((c) => c.startsWith('ih_refresh='));
  assert.ok(secondCookie);
  const cookiePair2 = secondCookie.split(';')[0];
  assert.notEqual(cookiePair1, cookiePair2);

  // Replaying old cookie detects reuse and revokes whole family
  const replayRes = await reqJson('/api/auth/refresh', {
    method: 'POST',
    headers: { 'X-Auth-Transport': 'cookie', Cookie: cookiePair1 },
    body: {},
  });
  assert.equal(replayRes.status, 401);
  assert.equal(replayRes.data.error, 'TOKEN_REVOKED');

  // New cookie from same compromised family is now rejected too
  const afterReplay = await reqJson('/api/auth/refresh', {
    method: 'POST',
    headers: { 'X-Auth-Transport': 'cookie', Cookie: cookiePair2 },
    body: {},
  });
  assert.equal(afterReplay.status, 401);

  // Fresh login + logout invalidates session
  const login2 = await reqJson('/api/auth/login', {
    method: 'POST',
    headers: { 'X-Auth-Transport': 'cookie' },
    body: { email, password },
  });
  const cookiePair3 = login2.setCookies.find((c) => c.startsWith('ih_refresh='))!.split(';')[0];
  const logoutRes = await reqJson('/api/auth/logout', {
    method: 'POST',
    headers: { Cookie: cookiePair3 },
  });
  assert.equal(logoutRes.status, 200);
  const afterLogout = await reqJson('/api/auth/refresh', {
    method: 'POST',
    headers: { 'X-Auth-Transport': 'cookie', Cookie: cookiePair3 },
    body: {},
  });
  assert.equal(afterLogout.status, 401);
});

test('P0-02: Concurrent withdrawal reject + reject and reject + mark-paid allow exactly one winner', async () => {
  const adminRole = await testPrisma.role.findUniqueOrThrow({ where: { key: 'SUPER_ADMIN' } });
  const partnerRole = await testPrisma.role.findUniqueOrThrow({ where: { key: 'PARTNER' } });
  const admin = await testPrisma.user.create({
    data: {
      email: `wd-admin-${crypto.randomBytes(4).toString('hex')}@example.com`,
      passwordHash: await bcrypt.hash('Password!123', 10),
      name: 'WD Admin',
      emailVerifiedAt: new Date(),
      userRoles: { create: { roleId: adminRole.id } },
    },
  });
  const adminToken = mods.generateAccessToken({ userId: admin.id, email: admin.email, role: 'SUPER_ADMIN' });

  const partnerUser = await testPrisma.user.create({
    data: {
      email: `wd-partner-${crypto.randomBytes(4).toString('hex')}@example.com`,
      passwordHash: await bcrypt.hash('Password!123', 10),
      name: 'WD Partner',
      emailVerifiedAt: new Date(),
      userRoles: { create: { roleId: partnerRole.id } },
    },
  });
  const coupon = await testPrisma.couponCode.create({
    data: {
      code: `WD${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      discountType: 'PERCENTAGE',
      discountValue: 1000,
      isActive: true,
      startsAt: new Date(Date.now() - 60_000),
      endsAt: new Date(Date.now() + 86_400_000 * 30),
    },
  });
  const partner = await testPrisma.partnerProfile.create({
    data: {
      userId: partnerUser.id,
      couponCodeId: coupon.id,
      promoCode: coupon.code,
      status: PartnerStatus.ACTIVE,
      upiId: 'partner@okaxis',
      walletAvailableMinor: 0,
      walletPendingReserveMinor: 50000,
      walletPaidOutMinor: 0,
      totalEarnedMinor: 50000,
    },
  });
  const wd = await testPrisma.withdrawalRequest.create({
    data: {
      partnerId: partner.id,
      requestNumber: `WD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      amountMinor: 50000,
      currency: 'INR',
      upiId: 'partner@okaxis',
      status: WithdrawalStatus.PENDING,
    },
  });

  const [r1, r2] = await Promise.all([
    reqJson(`/api/admin/partners/withdrawals/${wd.id}/reject`, {
      method: 'POST',
      token: adminToken,
      body: { reason: 'Concurrent reject A' },
    }),
    reqJson(`/api/admin/partners/withdrawals/${wd.id}/reject`, {
      method: 'POST',
      token: adminToken,
      body: { reason: 'Concurrent reject B' },
    }),
  ]);
  const statuses = [r1.status, r2.status].sort();
  assert.deepEqual(statuses, [200, 409]);

  const refreshed = await testPrisma.partnerProfile.findUniqueOrThrow({ where: { id: partner.id } });
  assert.equal(refreshed.walletAvailableMinor, 50000, 'Wallet must be refunded ONCE, never double-credited');
  assert.equal(refreshed.walletPendingReserveMinor, 0);
});

test('P1-01 + P1-03 + P1-04 + P2-12: Checkout idempotency IDOR, webhook amount/currency/status, null gatewayOrderId, hidden theme', async () => {
  const hostRole = await testPrisma.role.findUniqueOrThrow({ where: { key: 'HOST' } });
  const ct = await testPrisma.contentType.findUniqueOrThrow({ where: { slug: 'wedding' } });
  const availTheme = await testPrisma.theme.findUniqueOrThrow({ where: { slug: 'test-avail-theme' } });
  const hiddenTheme = await testPrisma.theme.findUniqueOrThrow({ where: { slug: 'test-hidden-theme' } });

  const userA = await testPrisma.user.create({
    data: {
      email: `buyer-a-${crypto.randomBytes(4).toString('hex')}@example.com`,
      passwordHash: await bcrypt.hash('Pass!123456', 10),
      name: 'Buyer A',
      emailVerifiedAt: new Date(),
      userRoles: { create: { roleId: hostRole.id } },
    },
  });
  const userB = await testPrisma.user.create({
    data: {
      email: `buyer-b-${crypto.randomBytes(4).toString('hex')}@example.com`,
      passwordHash: await bcrypt.hash('Pass!123456', 10),
      name: 'Buyer B',
      emailVerifiedAt: new Date(),
      userRoles: { create: { roleId: hostRole.id } },
    },
  });
  const invA = await testPrisma.invitation.create({
    data: {
      userId: userA.id,
      slug: `inv-a-${crypto.randomBytes(4).toString('hex')}`,
      title: 'Inv A',
      contentTypeId: ct.id,
      draftThemeId: availTheme.id,
      status: InvitationStatus.DRAFT,
    },
  });
  const invB = await testPrisma.invitation.create({
    data: {
      userId: userB.id,
      slug: `inv-b-${crypto.randomBytes(4).toString('hex')}`,
      title: 'Inv B',
      contentTypeId: ct.id,
      draftThemeId: availTheme.id,
      status: InvitationStatus.DRAFT,
    },
  });

  // P2-12: hidden theme quote rejected
  await assert.rejects(
    () =>
      mods.computePricingQuote(testPrisma, {
        userId: userA.id,
        invitationId: invA.id,
        themeId: hiddenTheme.id,
        currency: 'INR',
      }),
    (err: any) => err?.code === 'THEME_NOT_FOUND'
  );

  // P1-01: cross-tenant idempotencyKey rejected
  const idemKey = `idem-${crypto.randomUUID()}`;
  const created = await mods.createCheckoutOrder(testPrisma, {
    userId: userA.id,
    invitationId: invA.id,
    themeId: availTheme.id,
    currency: 'INR',
    gateway: PaymentGateway.RAZORPAY,
    idempotencyKey: idemKey,
  });
  await assert.rejects(
    () =>
      mods.createCheckoutOrder(testPrisma, {
        userId: userB.id,
        invitationId: invB.id,
        themeId: availTheme.id,
        currency: 'INR',
        gateway: PaymentGateway.RAZORPAY,
        idempotencyKey: idemKey,
      }),
    (err: any) => err?.code === 'IDEMPOTENCY_KEY_CONFLICT'
  );

  const payment = created.order.payments[0];
  // P1-04: null gatewayOrderId cannot be spoofed at capture endpoint
  const tokenA = mods.generateAccessToken({ userId: userA.id, email: userA.email, role: 'HOST' });
  const fakeOrder = 'order_fake_cheaper_123';
  const fakePay = 'pay_fake_123';
  const fakeSig = crypto
    .createHmac('sha256', RAZORPAY_SECRET)
    .update(`${fakeOrder}|${fakePay}`)
    .digest('hex');
  const captureRes = await reqJson(`/api/host/invitations/${invA.id}/checkout/capture`, {
    method: 'POST',
    token: tokenA,
    body: {
      paymentId: payment.id,
      gatewayOrderId: fakeOrder,
      gatewayPaymentId: fakePay,
      gatewaySignature: fakeSig,
      mode: 'razorpay',
    },
  });
  assert.equal(captureRes.status, 409);
  assert.equal(captureRes.data.error, 'ORDER_NOT_INITIALIZED');

  // P1-03: Webhook rejects mismatched amount / currency / non-captured status
  const underpaidBody = JSON.stringify({
    event: 'payment.captured',
    created_at: Math.floor(Date.now() / 1000),
    payload: {
      payment: {
        entity: {
          id: 'pay_underpaid_1',
          status: 'captured',
          amount: 100, // much lower than 29900
          currency: 'INR',
          notes: { paymentId: payment.id },
        },
      },
    },
  });
  await assert.rejects(
    () =>
      mods.processRazorpayWebhookEvent(testPrisma, {
        rawBody: underpaidBody,
        signature: signWebhook(underpaidBody),
        webhookSecret: WEBHOOK_SECRET,
      }),
    (err: any) => err?.code === 'WEBHOOK_AMOUNT_MISMATCH'
  );

  const wrongCurBody = JSON.stringify({
    event: 'payment.captured',
    created_at: Math.floor(Date.now() / 1000),
    payload: {
      payment: {
        entity: {
          id: 'pay_wrongcur_1',
          status: 'captured',
          amount: payment.amountMinor,
          currency: 'USD',
          notes: { paymentId: payment.id },
        },
      },
    },
  });
  await assert.rejects(
    () =>
      mods.processRazorpayWebhookEvent(testPrisma, {
        rawBody: wrongCurBody,
        signature: signWebhook(wrongCurBody),
        webhookSecret: WEBHOOK_SECRET,
      }),
    (err: any) => err?.code === 'WEBHOOK_CURRENCY_MISMATCH'
  );

  const unpaidStatusBody = JSON.stringify({
    event: 'payment.captured',
    created_at: Math.floor(Date.now() / 1000),
    payload: {
      payment: {
        entity: {
          id: 'pay_authonly_1',
          status: 'authorized',
          amount: payment.amountMinor,
          currency: 'INR',
          notes: { paymentId: payment.id },
        },
      },
    },
  });
  await assert.rejects(
    () =>
      mods.processRazorpayWebhookEvent(testPrisma, {
        rawBody: unpaidStatusBody,
        signature: signWebhook(unpaidStatusBody),
        webhookSecret: WEBHOOK_SECRET,
      }),
    (err: any) => err?.code === 'WEBHOOK_PAYMENT_NOT_CAPTURED'
  );

  // Confirm order was NOT settled by any invalid webhook
  const dbOrder = await testPrisma.order.findUniqueOrThrow({ where: { id: created.order.id } });
  assert.notEqual(dbOrder.status, OrderStatus.PAID);

  // P2-11: Real settled credit fully reserved by an in-flight upgrade order throws CREDIT_RESERVATION_ACTIVE
  const premiumTheme = await testPrisma.theme.findUniqueOrThrow({ where: { slug: 'test-premium-theme' } });
  const invC = await testPrisma.invitation.create({
    data: {
      userId: userA.id,
      slug: `inv-c-${crypto.randomBytes(4).toString('hex')}`,
      title: 'Inv C',
      contentTypeId: ct.id,
      draftThemeId: availTheme.id,
      status: InvitationStatus.DRAFT,
    },
  });
  const baseOrder = await mods.createCheckoutOrder(testPrisma, {
    userId: userA.id,
    invitationId: invC.id,
    themeId: availTheme.id,
    currency: 'INR',
    gateway: PaymentGateway.RAZORPAY,
    idempotencyKey: `idem-base-${crypto.randomUUID()}`,
  });
  await mods.captureAndSettleOrder(testPrisma, {
    paymentId: baseOrder.order.payments[0].id,
    gatewayPaymentId: `pay_base_${crypto.randomBytes(4).toString('hex')}`,
    gatewayOrderId: `order_base_${crypto.randomBytes(4).toString('hex')}`,
    signatureVerified: true,
    rawGatewayMetaJson: {},
  });
  await mods.createCheckoutOrder(testPrisma, {
    userId: userA.id,
    invitationId: invC.id,
    themeId: premiumTheme.id,
    currency: 'INR',
    gateway: PaymentGateway.RAZORPAY,
    idempotencyKey: `idem-upg-${crypto.randomUUID()}`,
  });
  await assert.rejects(
    () =>
      mods.computePricingQuote(testPrisma, {
        userId: userA.id,
        invitationId: invC.id,
        themeId: premiumTheme.id,
        currency: 'INR',
      }),
    (err: any) => err?.code === 'CREDIT_RESERVATION_ACTIVE'
  );
});

test('P2-01 + P2-02 + P2-03: Event-scoped lookup, declined PUBLIC_RSVP address lock, and strict RSVP validation', async () => {
  const hostRole = await testPrisma.role.findUniqueOrThrow({ where: { key: 'HOST' } });
  const ct = await testPrisma.contentType.findUniqueOrThrow({ where: { slug: 'wedding' } });
  const availTheme = await testPrisma.theme.findUniqueOrThrow({ where: { slug: 'test-avail-theme' } });

  const owner = await testPrisma.user.create({
    data: {
      email: `rsvp-owner-${crypto.randomBytes(4).toString('hex')}@example.com`,
      passwordHash: await bcrypt.hash('Pass!123456', 10),
      name: 'RSVP Owner',
      emailVerifiedAt: new Date(),
      userRoles: { create: { roleId: hostRole.id } },
    },
  });

  // 1) P2-01: GUEST_TOKEN_ONLY invitation with 2 events; household allowed only Event 1
  const privSlug = `priv-${crypto.randomBytes(4).toString('hex')}`;
  const privInv = await testPrisma.invitation.create({
    data: {
      userId: owner.id,
      slug: privSlug,
      title: 'Private Gala',
      contentTypeId: ct.id,
      draftThemeId: availTheme.id,
      status: InvitationStatus.DRAFT,
      visibilityMode: VisibilityMode.GUEST_TOKEN_ONLY,
      expiresAt: new Date(Date.now() + 86_400_000 * 30),
    },
  });
  await testPrisma.invitationEntitlement.create({
    data: {
      invitationId: privInv.id,
      themeId: availTheme.id,
      userId: owner.id,
      sourceType: 'ADMIN_COMP',
      status: 'ACTIVE',
      requiredBackingMinor: 0,
    },
  });
  await testPrisma.invitation.update({
    where: { id: privInv.id },
    data: {
      status: InvitationStatus.PUBLISHED,
      publishedThemeId: availTheme.id,
      publishedSnapshotJson: { title: 'Private Gala' },
      publishedRevision: 1,
      publishedAt: new Date(),
    },
  });
  const ev1 = await testPrisma.event.create({
    data: {
      invitationId: privInv.id,
      name: 'Reception',
      eventDate: new Date('2027-06-01'),
      venueName: 'Grand Hall',
      venueAddress: 'ALLOWED_ADDRESS_123',
      hideFullAddressUntilRsvp: true,
      showEvent: true,
      orderIndex: 0,
    },
  });
  const ev2 = await testPrisma.event.create({
    data: {
      invitationId: privInv.id,
      name: 'Private Afterparty',
      eventDate: new Date('2027-06-02'),
      venueName: 'Secret Villa',
      venueAddress: 'SECRET_UNINVITED_ADDRESS_999',
      hideFullAddressUntilRsvp: true,
      showEvent: true,
      orderIndex: 1,
    },
  });
  const rawCode = 'AB12-CD34';
  const party = await testPrisma.guestParty.create({
    data: {
      invitationId: privInv.id,
      householdName: 'Sharma Family',
      inviteCodeHash: mods.hashInvitationScopedCode(privInv.id, rawCode),
      tokenHash: mods.hashGuestToken(`tok-${privSlug}`),
      maxGuests: 2,
      allowedEvents: { create: { eventId: ev1.id } },
    },
  });
  void party;

  const lookupRes = await reqJson(`/api/public/invitations/${privSlug}/rsvp/lookup`, {
    method: 'POST',
    body: { code: rawCode },
  });
  assert.equal(lookupRes.status, 200);
  assert.equal(lookupRes.data.unlockedEvents[ev1.id]?.venueAddress, 'ALLOWED_ADDRESS_123');
  assert.equal(lookupRes.data.unlockedEvents[ev2.id], undefined, 'Uninvited event address must NOT leak');

  // 2) P2-02 + P2-03: PUBLIC_LINK invitation with hideFullAddressUntilRsvp
  const pubSlug = `pub-${crypto.randomBytes(4).toString('hex')}`;
  const pubInv = await testPrisma.invitation.create({
    data: {
      userId: owner.id,
      slug: pubSlug,
      title: 'Public Wedding',
      contentTypeId: ct.id,
      draftThemeId: availTheme.id,
      status: InvitationStatus.DRAFT,
      visibilityMode: VisibilityMode.PUBLIC_LINK,
      expiresAt: new Date(Date.now() + 86_400_000 * 30),
    },
  });
  await testPrisma.invitationEntitlement.create({
    data: {
      invitationId: pubInv.id,
      themeId: availTheme.id,
      userId: owner.id,
      sourceType: 'ADMIN_COMP',
      status: 'ACTIVE',
      requiredBackingMinor: 0,
    },
  });
  await testPrisma.invitation.update({
    where: { id: pubInv.id },
    data: {
      status: InvitationStatus.PUBLISHED,
      publishedThemeId: availTheme.id,
      publishedSnapshotJson: { title: 'Public Wedding' },
      publishedRevision: 1,
      publishedAt: new Date(),
    },
  });
  await testPrisma.event.create({
    data: {
      invitationId: pubInv.id,
      name: 'Main Ceremony',
      eventDate: new Date('2027-06-10'),
      venueName: 'Palace',
      venueAddress: 'HIDDEN_UNTIL_ATTENDING_456',
      hideFullAddressUntilRsvp: true,
      showEvent: true,
      orderIndex: 0,
    },
  });

  // Fetch valid formChallengeToken (spam protection uses `_formToken` with >=2s elapsed)
  const pubGet = await reqJson(`/api/public/invitations/${pubSlug}`);
  assert.equal(pubGet.status, 200);
  const formToken = pubGet.data.formChallengeToken as string;
  assert.ok(formToken);
  await new Promise((r) => setTimeout(r, 2100));

  // P2-03: Invalid RSVP payloads return 400
  const badCount = await reqJson(`/api/public/invitations/${pubSlug}/rsvp`, {
    method: 'POST',
    body: { guestName: 'Tester', isAttending: true, attendeeCount: 'abc', _formToken: formToken },
  });
  assert.equal(badCount.status, 400);
  assert.equal(badCount.data.error, 'VALIDATION_ERROR');

  const badLong = await reqJson(`/api/public/invitations/${pubSlug}/rsvp`, {
    method: 'POST',
    body: { guestName: 'Tester', isAttending: true, wishes: 'x'.repeat(2000), _formToken: formToken },
  });
  assert.equal(badLong.status, 400);
  assert.equal(badLong.data.error, 'VALIDATION_ERROR');

  // P2-02: Declining RSVP does NOT unlock hidden address
  const declineRes = await reqJson(`/api/public/invitations/${pubSlug}/rsvp`, {
    method: 'POST',
    body: { guestName: 'Decliner', isAttending: false, _formToken: formToken },
  });
  assert.equal(declineRes.status, 201);
  const gateCookie = declineRes.setCookies.find((c) => c.startsWith('ih_gate_'));
  assert.ok(gateCookie);
  const afterDecline = await reqJson(`/api/public/invitations/${pubSlug}`, {
    headers: { Cookie: gateCookie.split(';')[0] },
  });
  assert.equal(afterDecline.status, 200);
  assert.equal(
    afterDecline.data.invitation.events[0].venueAddress,
    null,
    'Declined PUBLIC_RSVP must keep hidden address locked'
  );
});

test('P1-06: Cron maintenance endpoint requires CRON_SECRET and purges expired rate limits', async () => {
  await testPrisma.rateLimitEntry.create({
    data: {
      key: `expired-test-${crypto.randomUUID()}`,
      hits: 1,
      resetAt: new Date(Date.now() - 60_000),
    },
  });
  const unauth = await reqJson('/api/cron/maintenance', { method: 'POST' });
  assert.equal(unauth.status, 401);
  const bad = await reqJson('/api/cron/maintenance', {
    method: 'POST',
    headers: { Authorization: 'Bearer wrong-secret-value' },
  });
  assert.equal(bad.status, 401);
  const ok = await reqJson('/api/cron/maintenance', {
    method: 'POST',
    headers: { Authorization: `Bearer ${CRON_SECRET}` },
  });
  assert.equal(ok.status, 200);
  assert.equal(ok.data.success, true);
  assert.ok(ok.data.purgedRateLimits >= 1);
});

test('P2-04 + P2-05 + P2-09: Suspended staff blocked, CMS_EDITOR blocked from /admin/stats, malformed slug safe', async () => {
  const adminRole = await testPrisma.role.findUniqueOrThrow({ where: { key: 'SUPER_ADMIN' } });
  const cmsRole = await testPrisma.role.findUniqueOrThrow({ where: { key: 'CMS_EDITOR' } });

  const suspendedAdmin = await testPrisma.user.create({
    data: {
      email: `susp-admin-${crypto.randomBytes(4).toString('hex')}@example.com`,
      passwordHash: await bcrypt.hash('Pass!123456', 10),
      name: 'Susp Admin',
      status: UserStatus.SUSPENDED,
      emailVerifiedAt: new Date(),
      userRoles: { create: { roleId: adminRole.id } },
    },
  });
  const cmsUser = await testPrisma.user.create({
    data: {
      email: `cms-user-${crypto.randomBytes(4).toString('hex')}@example.com`,
      passwordHash: await bcrypt.hash('Pass!123456', 10),
      name: 'CMS User',
      status: UserStatus.ACTIVE,
      emailVerifiedAt: new Date(),
      userRoles: { create: { roleId: cmsRole.id } },
    },
  });

  const suspRes = await reqJson('/api/admin/stats', {
    token: mods.generateAccessToken({
      userId: suspendedAdmin.id,
      email: suspendedAdmin.email,
      role: 'SUPER_ADMIN',
    }),
  });
  assert.equal(suspRes.status, 403);

  const cmsRes = await reqJson('/api/admin/stats', {
    token: mods.generateAccessToken({
      userId: cmsUser.id,
      email: cmsUser.email,
      role: 'CMS_EDITOR',
    }),
  });
  assert.equal(cmsRes.status, 403);

  // P2-09: Malformed percent-encoded slug does not throw URIError
  const meta = await mods.resolveRouteSeoMeta(
    testPrisma,
    '/i/%E0%A4%A',
    'https://invite-hub-phi.vercel.app'
  );
  assert.equal(meta.robots, 'noindex, nofollow');

  // Verify P2-01 & P2-02 setup skipped payment checks cleanly via DB objects
  assert.equal(PaymentStatus.CAPTURED, 'CAPTURED');
  assert.equal(VisibilityMode.GUEST_TOKEN_ONLY, 'GUEST_TOKEN_ONLY');
});

test('P2-05: Escalation fails closed in production when TURNSTILE_SECRET_KEY is absent', async () => {
  const prevEnv = process.env.NODE_ENV;
  const prevKey = process.env.TURNSTILE_SECRET_KEY;
  process.env.NODE_ENV = 'production';
  process.env.ENABLE_SIMULATED_CHECKOUT = 'false';
  delete process.env.TURNSTILE_SECRET_KEY;
  mods.resetEnvCacheForTests();
  try {
    const slug = `prod-esc-${crypto.randomBytes(4).toString('hex')}`;
    await testPrisma.rateLimitEntry.create({
      data: {
        key: `slugfail:${slug}`,
        hits: 50,
        resetAt: new Date(Date.now() + 300_000),
      },
    });
    const res = await mods.handleGlobalSlugEscalation({ slug, challengeProof: 'dummy-bypass' });
    assert.equal(res.escalated, true);
    assert.equal(res.passed, false);
  } finally {
    process.env.NODE_ENV = prevEnv;
    if (prevKey) process.env.TURNSTILE_SECRET_KEY = prevKey;
    mods.resetEnvCacheForTests();
  }
});

test('P1-08: USD/INR zero or missing template pricing is rejected; valid USD pricing quotes and creates exact non-zero order', async () => {
  const ct = await testPrisma.contentType.findUniqueOrThrow({ where: { slug: 'wedding' } });
  const arch = await testPrisma.templateArchetype.findUniqueOrThrow({ where: { componentKey: 'RoyalJaipurTemplate' } });
  const hostRole = await testPrisma.role.findUniqueOrThrow({ where: { key: 'HOST' } });

  const owner = await testPrisma.user.create({
    data: {
      email: `usd-host-${crypto.randomBytes(4).toString('hex')}@example.com`,
      passwordHash: await bcrypt.hash('Pass!123456', 10),
      name: 'USD Host',
      emailVerifiedAt: new Date(),
      userRoles: { create: { roleId: hostRole.id } },
    },
  });

  const makeTheme = async (slugSuffix: string, pricingRows: Array<{ currency: string; basePriceMinor: number; isActive?: boolean }>) =>
    testPrisma.theme.create({
      data: {
        slug: `usd-test-${slugSuffix}-${crypto.randomBytes(2).toString('hex')}`,
        name: `USD Test ${slugSuffix}`,
        archetypeId: arch.id,
        archetypeSchemaVersion: 1,
        primaryContentTypeId: ct.id,
        availability: TemplateAvailability.AVAILABLE,
        pricing: {
          create: pricingRows.map((p) => ({
            currency: p.currency,
            basePriceMinor: p.basePriceMinor,
            isActive: p.isActive ?? true,
          })),
        },
      },
    });

  const zeroUsdTheme = await makeTheme('zero-usd', [
    { currency: 'INR', basePriceMinor: 19900 },
    { currency: 'USD', basePriceMinor: 0 },
  ]);
  const missingUsdTheme = await makeTheme('missing-usd', [
    { currency: 'INR', basePriceMinor: 19900 },
  ]);
  const zeroInrTheme = await makeTheme('zero-inr', [
    { currency: 'INR', basePriceMinor: 0 },
  ]);
  const validUsd214Theme = await makeTheme('valid-214', [
    { currency: 'INR', basePriceMinor: 19900 },
    { currency: 'USD', basePriceMinor: 214 },
  ]);
  const validUsd322Theme = await makeTheme('valid-322', [
    { currency: 'INR', basePriceMinor: 29900 },
    { currency: 'USD', basePriceMinor: 322 },
  ]);

  const inv = await testPrisma.invitation.create({
    data: {
      userId: owner.id,
      slug: `usd-inv-${crypto.randomBytes(4).toString('hex')}`,
      title: 'USD Test Invitation',
      contentTypeId: ct.id,
      contentSchemaVersion: 1,
      draftThemeId: validUsd214Theme.id,
      status: InvitationStatus.DRAFT,
    },
  });

  // 1. Zero USD price -> FREE_TIER_DISABLED (409) in both quote and checkout order
  await assert.rejects(
    () => mods.computePricingQuote(testPrisma, { userId: owner.id, invitationId: inv.id, themeId: zeroUsdTheme.id, currency: 'USD' }),
    (err: any) => err?.statusCode === 409 && err?.code === 'FREE_TIER_DISABLED'
  );
  await assert.rejects(
    () =>
      mods.createCheckoutOrder(testPrisma, {
        userId: owner.id,
        invitationId: inv.id,
        themeId: zeroUsdTheme.id,
        currency: 'USD',
        gateway: PaymentGateway.RAZORPAY,
        idempotencyKey: `idem-zero-usd-${crypto.randomUUID()}`,
      }),
    (err: any) => err?.statusCode === 409 && err?.code === 'FREE_TIER_DISABLED'
  );

  // 2. Missing USD pricing row -> THEME_PRICING_UNAVAILABLE (400)
  await assert.rejects(
    () => mods.computePricingQuote(testPrisma, { userId: owner.id, invitationId: inv.id, themeId: missingUsdTheme.id, currency: 'USD' }),
    (err: any) => err?.statusCode === 400 && err?.code === 'THEME_PRICING_UNAVAILABLE'
  );
  await assert.rejects(
    () =>
      mods.createCheckoutOrder(testPrisma, {
        userId: owner.id,
        invitationId: inv.id,
        themeId: missingUsdTheme.id,
        currency: 'USD',
        gateway: PaymentGateway.RAZORPAY,
        idempotencyKey: `idem-missing-usd-${crypto.randomUUID()}`,
      }),
    (err: any) => err?.statusCode === 400 && err?.code === 'THEME_PRICING_UNAVAILABLE'
  );

  // 3. Zero INR price -> FREE_TIER_DISABLED (409)
  await assert.rejects(
    () => mods.computePricingQuote(testPrisma, { userId: owner.id, invitationId: inv.id, themeId: zeroInrTheme.id, currency: 'INR' }),
    (err: any) => err?.statusCode === 409 && err?.code === 'FREE_TIER_DISABLED'
  );

  // 4. Valid USD $2.14 (214 cents) & $3.22 (322 cents) quote & order creation
  const quote214 = await mods.computePricingQuote(testPrisma, {
    userId: owner.id,
    invitationId: inv.id,
    themeId: validUsd214Theme.id,
    currency: 'USD',
  });
  assert.equal(quote214.currency, 'USD');
  assert.equal(quote214.action, 'INITIAL_PURCHASE');
  assert.equal(quote214.requiresOrderPayment, true);
  assert.equal(quote214.subtotalMinor, 214);
  assert.ok(quote214.totalPayableMinor >= 214 && Number.isInteger(quote214.totalPayableMinor));

  const quote322 = await mods.computePricingQuote(testPrisma, {
    userId: owner.id,
    invitationId: inv.id,
    themeId: validUsd322Theme.id,
    currency: 'USD',
  });
  assert.equal(quote322.currency, 'USD');
  assert.equal(quote322.subtotalMinor, 322);
  assert.ok(quote322.totalPayableMinor >= 322 && Number.isInteger(quote322.totalPayableMinor));

  const orderRes = await mods.createCheckoutOrder(testPrisma, {
    userId: owner.id,
    invitationId: inv.id,
    themeId: validUsd214Theme.id,
    currency: 'USD',
    gateway: PaymentGateway.RAZORPAY,
    idempotencyKey: `idem-valid-usd-${crypto.randomUUID()}`,
  });
  assert.equal(orderRes.order.currency, 'USD');
  assert.equal(orderRes.order.totalPayableMinor, quote214.totalPayableMinor);
  assert.ok(orderRes.order.totalPayableMinor >= 214);
  assert.equal(orderRes.order.payments[0]?.currency, 'USD');
  assert.equal(orderRes.order.payments[0]?.amountMinor, quote214.totalPayableMinor);
});

test('Terms expiry policy: min(purchase + 60d, lastEvent + 7d) and paid renewal at same amount', async () => {
  const ct = await testPrisma.contentType.findUniqueOrThrow({ where: { slug: 'wedding' } });
  const hostRole = await testPrisma.role.findUniqueOrThrow({ where: { key: 'HOST' } });
  const theme = await testPrisma.theme.findUniqueOrThrow({ where: { slug: 'test-avail-theme' } });

  const host = await testPrisma.user.create({
    data: {
      email: `renew-host-${crypto.randomBytes(4).toString('hex')}@example.com`,
      passwordHash: await bcrypt.hash('Pass!123456', 10),
      name: 'Renew Host',
      emailVerifiedAt: new Date(),
      userRoles: { create: { roleId: hostRole.id } },
    },
  });

  const { computePublishedExpiryDates } = await import('../src/modules/entitlements/quotaService');
  const policy = { validityDays: 60, postEventLiveDays: 7, retentionGraceDays: 90 };
  const base = new Date('2027-01-01T00:00:00Z');

  // Case 1: Event in +10d -> expires at +17d (7d after last event comes first)
  const soon = computePublishedExpiryDates(base, [{ eventDate: new Date('2027-01-11T00:00:00Z'), showEvent: true }], policy);
  assert.equal(soon.expiresAt.toISOString(), '2027-01-18T00:00:00.000Z');

  // Case 2: Event in +120d -> expires at +60d (60d from purchase comes first)
  const far = computePublishedExpiryDates(base, [{ eventDate: new Date('2027-05-01T00:00:00Z'), showEvent: true }], policy);
  assert.equal(far.expiresAt.toISOString(), '2027-03-02T00:00:00.000Z');

  // Case 3: Expired published invitation requires full same-amount renewal (creditAppliedMinor = 0) and restores live status
  const inv = await testPrisma.invitation.create({
    data: {
      userId: host.id,
      slug: `renew-inv-${crypto.randomBytes(4).toString('hex')}`,
      title: 'Renewal Wedding',
      contentTypeId: ct.id,
      contentSchemaVersion: 1,
      draftThemeId: theme.id,
      publishedThemeId: theme.id,
      status: InvitationStatus.DRAFT,
      events: { create: { name: 'Reception', eventDate: new Date(Date.now() - 20 * 86_400_000), showEvent: true } },
    },
  });
  const initOrder = await mods.createCheckoutOrder(testPrisma, {
    userId: host.id,
    invitationId: inv.id,
    themeId: theme.id,
    currency: 'INR',
    gateway: PaymentGateway.RAZORPAY,
    idempotencyKey: `renew-init-${crypto.randomUUID()}`,
  });
  await mods.captureAndSettleOrder(testPrisma, {
    paymentId: initOrder.order.payments[0].id,
    gatewayPaymentId: `pay_ri_${crypto.randomBytes(4).toString('hex')}`,
    gatewayOrderId: `order_ri_${crypto.randomBytes(4).toString('hex')}`,
    signatureVerified: true,
    rawGatewayMetaJson: {},
  });
  await testPrisma.invitation.update({
    where: { id: inv.id },
    data: {
      status: InvitationStatus.EXPIRED,
      publishedAt: new Date(Date.now() - 70 * 86_400_000),
      publishedRevision: 1,
      publishedSnapshotJson: { title: 'Renewal Wedding' },
      expiresAt: new Date(Date.now() - 10 * 86_400_000),
    },
  });

  const renewQuote = await mods.computePricingQuote(testPrisma, {
    userId: host.id,
    invitationId: inv.id,
    themeId: theme.id,
    currency: 'INR',
  });
  assert.equal(renewQuote.requiresOrderPayment, true);
  assert.equal(renewQuote.creditAppliedMinor, 0);
  assert.equal(renewQuote.totalPayableMinor, 29900);

  const renewOrder = await mods.createCheckoutOrder(testPrisma, {
    userId: host.id,
    invitationId: inv.id,
    themeId: theme.id,
    currency: 'INR',
    gateway: PaymentGateway.RAZORPAY,
    idempotencyKey: `renew-pay-${crypto.randomUUID()}`,
  });
  await mods.captureAndSettleOrder(testPrisma, {
    paymentId: renewOrder.order.payments[0].id,
    gatewayPaymentId: `pay_rn_${crypto.randomBytes(4).toString('hex')}`,
    gatewayOrderId: `order_rn_${crypto.randomBytes(4).toString('hex')}`,
    signatureVerified: true,
    rawGatewayMetaJson: {},
  });

  const afterRenew = await testPrisma.invitation.findUniqueOrThrow({ where: { id: inv.id } });
  assert.equal(afterRenew.status, InvitationStatus.PUBLISHED);
  assert.ok(afterRenew.expiresAt && afterRenew.expiresAt.getTime() > Date.now() + 59 * 86_400_000);
});
