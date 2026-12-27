import { Router, Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import { z } from 'zod';
import {
  signupSchema,
  loginSchema,
  refreshSchema,
  verifyEmailSchema,
  verifyOtpSchema,
  resendOtpSchema,
  googleAuthSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '@invitehub/shared';
import { Prisma } from '@prisma/client';
import { prisma, withDbRetry } from '../lib/prisma';
import { getEnvConfig } from '../config/env';
import { isOriginAllowed } from '../config/cors';
import {
  generateAccessToken,
  generateRefreshToken,
  getRefreshExpiryDate,
  hashRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  verifyEmailVerificationToken,
  hashSignupOtp,
  verifyTimingSafeHex,
  hashPasswordResetToken,
} from '../lib/jwt';
import {
  isEmailDeliveryConfigured,
  sendSignupOtpEmail,
  sendPasswordResetEmail,
} from '../lib/mailer';

const router = Router();

const SIGNUP_OTP_PREFIX = 'SIGNUP_OTP:';
const SIGNUP_OTP_TTL_MINUTES = 10;
const SIGNUP_OTP_RESEND_COOLDOWN_MS = 30_000;
const MAX_OTP_VERIFY_ATTEMPTS = 5;
const PASSWORD_RESET_TTL_MINUTES = 30;
const PASSWORD_RESET_PURPOSE = 'PASSWORD_RESET';
const REFRESH_COOKIE_NAME = 'ih_refresh';

function isCookieOnlyTransport(req: Request): boolean {
  return String(req.headers['x-auth-transport'] || '').toLowerCase() === 'cookie';
}

function setRefreshCookie(res: Response, token: string, expiresAt: Date): void {
  const env = getEnvConfig();
  res.cookie(REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    path: '/api/auth',
    expires: expiresAt,
  });
}

function clearRefreshCookie(res: Response): void {
  const env = getEnvConfig();
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    path: '/api/auth',
  });
}

async function issueSessionTokensAndCookie(
  req: Request,
  res: Response,
  user: { id: string; email: string },
  roleKey: string,
  familyId?: string
): Promise<{ accessToken: string; refreshToken?: string }> {
  const accessToken = generateAccessToken({ userId: user.id, email: user.email, role: roleKey });
  const refreshToken = generateRefreshToken({ userId: user.id, email: user.email, role: roleKey });
  const expiresAt = getRefreshExpiryDate();
  await withDbRetry(() =>
    prisma.refreshSession.create({
      data: {
        userId: user.id,
        familyId: familyId || crypto.randomUUID(),
        tokenHash: hashRefreshToken(refreshToken),
        userAgent: (req.get('user-agent') || '').slice(0, 500) || null,
        ipAddress: (req.ip || '').slice(0, 64) || null,
        expiresAt,
      },
    })
  );
  setRefreshCookie(res, refreshToken, expiresAt);
  return isCookieOnlyTransport(req) ? { accessToken } : { accessToken, refreshToken };
}

export interface VerifiedGoogleIdentity {
  email: string;
  emailVerified: boolean;
  name?: string;
}

type GoogleTokenVerifier = (credential: string, clientId: string) => Promise<VerifiedGoogleIdentity>;

let testGoogleVerifier: GoogleTokenVerifier | null = null;
const googleClientCache = new Map<string, OAuth2Client>();

/** Register or clear a mock Google ID-token verifier for automated tests. */
export function setGoogleVerifierForTests(verifier: GoogleTokenVerifier | null): void {
  testGoogleVerifier = verifier;
}

async function verifyGoogleCredentialToken(
  credential: string,
  clientId: string
): Promise<VerifiedGoogleIdentity> {
  if (testGoogleVerifier) {
    return testGoogleVerifier(credential, clientId);
  }

  let client = googleClientCache.get(clientId);
  if (!client) {
    client = new OAuth2Client(clientId);
    googleClientCache.set(clientId, client);
  }

  const ticket = await client.verifyIdToken({
    idToken: credential,
    audience: clientId,
  });
  const payload = ticket.getPayload();
  if (!payload || !payload.email) {
    throw new Error('GOOGLE_PAYLOAD_INVALID');
  }
  return {
    email: payload.email.toLowerCase(),
    emailVerified: Boolean(payload.email_verified),
    name: payload.name || undefined,
  };
}

function validateRequest<T>(schema: z.ZodSchema<T>, data: unknown): T {
  return schema.parse(data);
}

function resolveUserRoleKey(
  userRoles: Array<{ role: { key: string; isStaffRole: boolean } }> | undefined
): string {
  if (!userRoles || userRoles.length === 0) return 'host';
  const superAdmin = userRoles.find((ur) => ur.role.key === 'SUPER_ADMIN');
  if (superAdmin) return 'SUPER_ADMIN';
  const staff = userRoles.find((ur) => ur.role.isStaffRole);
  if (staff) return staff.role.key;
  const first = userRoles[0]?.role.key;
  return first === 'HOST' ? 'host' : first || 'host';
}

function formatUserResponse(user: any, primaryRole: string) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: primaryRole,
    subscriptionTier: 'free',
    emailVerified: Boolean(user.emailVerifiedAt),
    createdAt: user.createdAt,
  };
}

function parseOtpAttemptCount(purpose: string): number {
  const raw = purpose.slice(SIGNUP_OTP_PREFIX.length);
  const count = Number.parseInt(raw, 10);
  return Number.isFinite(count) && count >= 0 ? count : 0;
}

function resolveFrontendOrigin(req: Request): string {
  const env = getEnvConfig();
  const originHeader = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : '';
  if (originHeader && isOriginAllowed(originHeader, env)) {
    return originHeader;
  }
  return env.APP_URL || env.CORS_ORIGINS[0] || 'http://localhost:5173';
}

async function issueSignupOtpTokenAndSend(params: {
  userId: string;
  email: string;
  name: string;
}): Promise<{ delivered: boolean; devOtp?: string }> {
  const env = getEnvConfig();
  const otp = crypto.randomInt(100000, 1000000).toString();
  const tokenHash = hashSignupOtp(params.userId, otp);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SIGNUP_OTP_TTL_MINUTES * 60 * 1000);

  const tokenRecord = await prisma.$transaction(async (tx) => {
    await tx.authVerificationToken.updateMany({
      where: {
        userId: params.userId,
        purpose: { startsWith: SIGNUP_OTP_PREFIX },
        usedAt: null,
      },
      data: { usedAt: now },
    });

    return tx.authVerificationToken.create({
      data: {
        userId: params.userId,
        purpose: `${SIGNUP_OTP_PREFIX}0`,
        tokenHash,
        expiresAt,
      },
    });
  });

  try {
    const mailResult = await sendSignupOtpEmail({
      to: params.email,
      name: params.name,
      otp,
      expiresMinutes: SIGNUP_OTP_TTL_MINUTES,
    });
    const isDevOrTest = env.NODE_ENV === 'development' || env.NODE_ENV === 'test';
    return {
      delivered: mailResult.delivered,
      ...(isDevOrTest && mailResult.devFallback ? { devOtp: otp } : {}),
    };
  } catch (err) {
    // Invalidate unsent OTP token so users can immediately trigger a clean retry
    await prisma.authVerificationToken
      .update({
        where: { id: tokenRecord.id },
        data: { usedAt: new Date() },
      })
      .catch(() => {});
    throw err;
  }
}

router.get('/config', (_req: Request, res: Response) => {
  const env = getEnvConfig();
  res.json({
    emailOtpEnabled: env.ENABLE_EMAIL_VERIFICATION,
    emailDeliveryConfigured: isEmailDeliveryConfigured(),
    googleEnabled: Boolean(env.GOOGLE_CLIENT_ID),
    googleClientId: env.GOOGLE_CLIENT_ID || null,
  });
});

router.post('/signup', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const env = getEnvConfig();
    const { email, password, name } = validateRequest(signupSchema, req.body);
    const normalizedEmail = email.toLowerCase();

    if (env.ENABLE_EMAIL_VERIFICATION && env.NODE_ENV === 'production' && !isEmailDeliveryConfigured()) {
      return res.status(503).json({
        error: 'EMAIL_DELIVERY_NOT_CONFIGURED',
        message:
          'Email OTP verification requires Gmail SMTP credentials (SMTP_USER & SMTP_PASS) configured on the server.',
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: {
        userRoles: { include: { role: { select: { key: true, isStaffRole: true } } } },
      },
    });

    if (existingUser) {
      if (existingUser.deletedAt || existingUser.status === 'SUSPENDED') {
        return res.status(403).json({
          error: 'ACCOUNT_UNAVAILABLE',
          message: 'This account is suspended or unavailable.',
        });
      }

      // Already verified (or legacy direct mode) -> reject duplicate signup
      if (existingUser.emailVerifiedAt || !env.ENABLE_EMAIL_VERIFICATION) {
        return res.status(400).json({
          error: 'User already exists',
          message: 'An account with this email already exists.',
        });
      }

      // Unverified pending user: enforce cooldown & resend OTP WITHOUT overwriting existing passwordHash (prevents pre-hijack)
      const latestOtp = await prisma.authVerificationToken.findFirst({
        where: { userId: existingUser.id, purpose: { startsWith: SIGNUP_OTP_PREFIX } },
        orderBy: { createdAt: 'desc' },
      });
      if (latestOtp && Date.now() - latestOtp.createdAt.getTime() < SIGNUP_OTP_RESEND_COOLDOWN_MS) {
        const retryAfterSeconds = Math.ceil(
          (SIGNUP_OTP_RESEND_COOLDOWN_MS - (Date.now() - latestOtp.createdAt.getTime())) / 1000
        );
        return res.status(429).json({
          error: 'OTP_RESEND_COOLDOWN',
          retryAfterSeconds,
          message: `An OTP was just sent. Please wait ${retryAfterSeconds}s or enter the code from your inbox.`,
        });
      }

      const otpDispatch = await issueSignupOtpTokenAndSend({
        userId: existingUser.id,
        email: existingUser.email,
        name: existingUser.name,
      });

      return res.status(200).json({
        requiresOtpVerification: true,
        email: existingUser.email,
        expiresInMinutes: SIGNUP_OTP_TTL_MINUTES,
        message: 'We sent a fresh 6-digit verification code to your email.',
        ...(otpDispatch.devOtp ? { _devOtp: otpDispatch.devOtp } : {}),
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const hostRole = await prisma.role.findUnique({ where: { key: 'HOST' } });

    const user = await prisma.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
        name,
        emailVerifiedAt: env.ENABLE_EMAIL_VERIFICATION ? null : new Date(),
        ...(hostRole
          ? {
              userRoles: {
                create: { roleId: hostRole.id },
              },
            }
          : {}),
      },
      include: {
        userRoles: { include: { role: { select: { key: true, isStaffRole: true } } } },
      },
    });

    if (!env.ENABLE_EMAIL_VERIFICATION) {
      const roleKey = resolveUserRoleKey(user.userRoles);
      const tokens = await issueSessionTokensAndCookie(req, res, user, roleKey);

      return res.status(201).json({
        message: 'Account created successfully',
        user: formatUserResponse(user, roleKey),
        ...tokens,
      });
    }

    const otpDispatch = await issueSignupOtpTokenAndSend({
      userId: user.id,
      email: user.email,
      name: user.name,
    });

    return res.status(201).json({
      requiresOtpVerification: true,
      email: user.email,
      expiresInMinutes: SIGNUP_OTP_TTL_MINUTES,
      message: `We sent a 6-digit verification code to ${user.email}. Enter it below to activate your account.`,
      ...(otpDispatch.devOtp ? { _devOtp: otpDispatch.devOtp } : {}),
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation error',
        message: error.issues[0]?.message || 'Validation error',
        details: error.issues,
      });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return res.status(400).json({
        error: 'User already exists',
        message: 'An account with this email already exists.',
      });
    }
    if (error?.message === 'EMAIL_DELIVERY_NOT_CONFIGURED') {
      return res.status(503).json({
        error: 'EMAIL_DELIVERY_NOT_CONFIGURED',
        message: 'Email delivery is not configured on the server.',
      });
    }
    next(error);
  }
});

router.post('/verify-signup-otp', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, otp } = validateRequest(verifyOtpSchema, req.body);
    const normalizedEmail = email.toLowerCase();

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: {
        userRoles: { include: { role: { select: { key: true, isStaffRole: true } } } },
      },
    });

    if (!user || user.deletedAt) {
      return res.status(400).json({
        error: 'INVALID_OTP',
        message: 'Invalid verification code or email.',
      });
    }

    if (user.status === 'SUSPENDED') {
      return res.status(403).json({
        error: 'ACCOUNT_SUSPENDED',
        message: 'Your account has been suspended.',
      });
    }

    if (user.emailVerifiedAt) {
      return res.status(400).json({
        error: 'ALREADY_VERIFIED',
        message: 'Your email is already verified. Please sign in.',
      });
    }

    const now = new Date();
    const otpCheck = await prisma.$transaction(async (tx) => {
      const latest = await tx.authVerificationToken.findFirst({
        where: {
          userId: user.id,
          purpose: { startsWith: SIGNUP_OTP_PREFIX },
          usedAt: null,
        },
        orderBy: { createdAt: 'desc' },
        select: { id: true },
      });
      if (!latest) {
        return { outcome: 'EXPIRED' as const };
      }

      await tx.$queryRaw`SELECT id FROM auth_verification_tokens WHERE id = ${latest.id}::uuid FOR UPDATE`;
      const locked = await tx.authVerificationToken.findUnique({ where: { id: latest.id } });
      if (!locked || locked.usedAt || locked.expiresAt <= now) {
        return { outcome: 'EXPIRED' as const };
      }

      const attempts = parseOtpAttemptCount(locked.purpose);
      if (attempts >= MAX_OTP_VERIFY_ATTEMPTS) {
        await tx.authVerificationToken.update({
          where: { id: locked.id },
          data: { usedAt: now },
        });
        return { outcome: 'EXCEEDED' as const };
      }

      const candidateHash = hashSignupOtp(user.id, otp);
      if (!verifyTimingSafeHex(locked.tokenHash, candidateHash)) {
        const nextAttempts = attempts + 1;
        const exhausted = nextAttempts >= MAX_OTP_VERIFY_ATTEMPTS;
        await tx.authVerificationToken.update({
          where: { id: locked.id },
          data: {
            purpose: `${SIGNUP_OTP_PREFIX}${nextAttempts}`,
            ...(exhausted ? { usedAt: now } : {}),
          },
        });
        return {
          outcome: exhausted ? ('EXCEEDED' as const) : ('INVALID' as const),
          remaining: Math.max(0, MAX_OTP_VERIFY_ATTEMPTS - nextAttempts),
        };
      }

      await tx.authVerificationToken.updateMany({
        where: {
          userId: user.id,
          purpose: { startsWith: SIGNUP_OTP_PREFIX },
          usedAt: null,
        },
        data: { usedAt: now },
      });

      const updatedUser = await tx.user.update({
        where: { id: user.id },
        data: { emailVerifiedAt: now, lastLoginAt: now },
        include: {
          userRoles: { include: { role: { select: { key: true, isStaffRole: true } } } },
        },
      });
      return { outcome: 'VERIFIED' as const, user: updatedUser };
    });

    if (otpCheck.outcome === 'EXPIRED') {
      return res.status(400).json({
        error: 'OTP_EXPIRED',
        message: 'Verification code has expired. Please request a new code.',
      });
    }
    if (otpCheck.outcome === 'EXCEEDED') {
      return res.status(429).json({
        error: 'OTP_ATTEMPTS_EXCEEDED',
        message: 'Too many incorrect OTP attempts. Please request a new verification code.',
      });
    }
    if (otpCheck.outcome === 'INVALID') {
      return res.status(400).json({
        error: 'INVALID_OTP',
        message: `Invalid verification code. ${otpCheck.remaining} attempt(s) remaining.`,
      });
    }

    if (otpCheck.outcome !== 'VERIFIED' || !otpCheck.user) {
      return res.status(400).json({
        error: 'INVALID_OTP',
        message: 'Verification failed. Please request a new verification code.',
      });
    }

    const verifiedUser = otpCheck.user;
    const roleKey = resolveUserRoleKey(verifiedUser.userRoles);
    const tokens = await issueSessionTokensAndCookie(req, res, verifiedUser, roleKey);

    res.json({
      message: 'Email verified successfully. Welcome to The Invite Studio!',
      user: formatUserResponse(verifiedUser, roleKey),
      ...tokens,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation error',
        message: error.issues[0]?.message || 'Validation error',
        details: error.issues,
      });
    }
    next(error);
  }
});

router.post('/resend-signup-otp', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const env = getEnvConfig();
    const { email } = validateRequest(resendOtpSchema, req.body);
    const normalizedEmail = email.toLowerCase();

    if (env.NODE_ENV === 'production' && !isEmailDeliveryConfigured()) {
      return res.status(503).json({
        error: 'EMAIL_DELIVERY_NOT_CONFIGURED',
        message:
          'Email OTP verification requires Gmail SMTP credentials (SMTP_USER & SMTP_PASS) configured on the server.',
      });
    }

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user || user.deletedAt || user.status === 'SUSPENDED') {
      return res.json({
        message: 'If an unverified account exists for this email, a new code has been sent.',
      });
    }

    if (user.emailVerifiedAt) {
      return res.status(400).json({
        error: 'ALREADY_VERIFIED',
        message: 'This email is already verified. Please sign in.',
      });
    }

    const latestOtp = await prisma.authVerificationToken.findFirst({
      where: { userId: user.id, purpose: { startsWith: SIGNUP_OTP_PREFIX } },
      orderBy: { createdAt: 'desc' },
    });

    if (latestOtp && Date.now() - latestOtp.createdAt.getTime() < SIGNUP_OTP_RESEND_COOLDOWN_MS) {
      const retryAfterSeconds = Math.ceil(
        (SIGNUP_OTP_RESEND_COOLDOWN_MS - (Date.now() - latestOtp.createdAt.getTime())) / 1000
      );
      return res.status(429).json({
        error: 'OTP_RESEND_COOLDOWN',
        retryAfterSeconds,
        message: `Please wait ${retryAfterSeconds}s before requesting another code.`,
      });
    }

    const otpDispatch = await issueSignupOtpTokenAndSend({
      userId: user.id,
      email: user.email,
      name: user.name,
    });

    res.json({
      message: `A new 6-digit verification code was sent to ${user.email}.`,
      expiresInMinutes: SIGNUP_OTP_TTL_MINUTES,
      ...(otpDispatch.devOtp ? { _devOtp: otpDispatch.devOtp } : {}),
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation error',
        message: error.issues[0]?.message || 'Validation error',
        details: error.issues,
      });
    }
    next(error);
  }
});

router.post('/google', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const env = getEnvConfig();
    if (!env.GOOGLE_CLIENT_ID) {
      return res.status(503).json({
        error: 'GOOGLE_AUTH_NOT_CONFIGURED',
        message: 'Google Sign-In is not configured yet on this server.',
      });
    }

    const { credential } = validateRequest(googleAuthSchema, req.body);

    let googleIdentity: VerifiedGoogleIdentity;
    try {
      googleIdentity = await verifyGoogleCredentialToken(credential, env.GOOGLE_CLIENT_ID);
    } catch {
      return res.status(401).json({
        error: 'INVALID_GOOGLE_TOKEN',
        message: 'Google sign-in verification failed. Please try again.',
      });
    }

    if (!googleIdentity.emailVerified) {
      return res.status(403).json({
        error: 'GOOGLE_EMAIL_UNVERIFIED',
        message: 'Your Google account email is not verified.',
      });
    }

    const normalizedEmail = googleIdentity.email.toLowerCase();
    const now = new Date();

    let user = await withDbRetry(() =>
      prisma.user.findUnique({
        where: { email: normalizedEmail },
        include: {
          userRoles: { include: { role: { select: { key: true, isStaffRole: true } } } },
        },
      })
    );

    if (user) {
      if (user.deletedAt || user.status === 'SUSPENDED') {
        return res.status(403).json({
          error: 'ACCOUNT_SUSPENDED',
          message: 'Your account is suspended or unavailable.',
        });
      }

      user = await prisma.$transaction(async (tx) => {
        if (!user!.emailVerifiedAt) {
          await tx.authVerificationToken.updateMany({
            where: {
              userId: user!.id,
              purpose: { startsWith: SIGNUP_OTP_PREFIX },
              usedAt: null,
            },
            data: { usedAt: now },
          });
        }

        return tx.user.update({
          where: { id: user!.id },
          data: {
            emailVerifiedAt: user!.emailVerifiedAt ?? now,
            lastLoginAt: now,
          },
          include: {
            userRoles: { include: { role: { select: { key: true, isStaffRole: true } } } },
          },
        });
      });
    } else {
      const hostRole = await prisma.role.findUnique({ where: { key: 'HOST' } });
      const generatedSecretHash = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 12);
      const displayName =
        googleIdentity.name?.trim().slice(0, 120) || normalizedEmail.split('@')[0] || 'Guest Host';

      user = await prisma.user.create({
        data: {
          email: normalizedEmail,
          passwordHash: generatedSecretHash,
          name: displayName,
          emailVerifiedAt: now,
          lastLoginAt: now,
          ...(hostRole
            ? {
                userRoles: {
                  create: { roleId: hostRole.id },
                },
              }
            : {}),
        },
        include: {
          userRoles: { include: { role: { select: { key: true, isStaffRole: true } } } },
        },
      });
    }

    const roleKey = resolveUserRoleKey(user.userRoles);
    const tokens = await issueSessionTokensAndCookie(req, res, user, roleKey);

    res.json({
      message: 'Signed in with Google successfully',
      user: formatUserResponse(user, roleKey),
      ...tokens,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation error',
        message: error.issues[0]?.message || 'Validation error',
        details: error.issues,
      });
    }
    next(error);
  }
});

router.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const env = getEnvConfig();
    const { email, password } = validateRequest(loginSchema, req.body);

    const user = await withDbRetry(() =>
      prisma.user.findUnique({
        where: { email: email.toLowerCase() },
        include: {
          userRoles: { include: { role: { select: { key: true, isStaffRole: true } } } },
        },
      })
    );

    if (!user || user.deletedAt) {
      return res.status(401).json({
        error: 'Authentication failed',
        message: 'Invalid email or password.',
      });
    }

    if (user.status === 'SUSPENDED') {
      return res.status(403).json({
        error: 'ACCOUNT_SUSPENDED',
        message: 'Your account has been suspended. Please contact support.',
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({
        error: 'Authentication failed',
        message: 'Invalid email or password.',
      });
    }

    if (env.ENABLE_EMAIL_VERIFICATION && !user.emailVerifiedAt) {
      return res.status(403).json({
        error: 'EMAIL_NOT_VERIFIED',
        requiresOtpVerification: true,
        email: user.email,
        message: 'Please verify your email address with your 6-digit OTP before signing in.',
      });
    }

    const roleKey = resolveUserRoleKey(user.userRoles);
    const tokens = await issueSessionTokensAndCookie(req, res, user, roleKey);

    await withDbRetry(() =>
      prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      })
    );

    res.json({
      message: 'Login successful',
      user: formatUserResponse(user, roleKey),
      ...tokens,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation error',
        message: error.issues[0]?.message || 'Validation error',
        details: error.issues,
      });
    }
    next(error);
  }
});

router.post('/refresh', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const env = getEnvConfig();
    if (!isOriginAllowed(req.headers.origin, env)) {
      return res.status(403).json({
        error: 'FORBIDDEN_ORIGIN',
        message: 'Cross-origin refresh request blocked.',
      });
    }

    const cookieToken =
      typeof req.cookies?.[REFRESH_COOKIE_NAME] === 'string'
        ? req.cookies[REFRESH_COOKIE_NAME].trim()
        : '';
    const bodyToken =
      typeof req.body?.refreshToken === 'string' ? req.body.refreshToken.trim() : '';
    const rawRefreshToken = cookieToken || bodyToken;

    if (!rawRefreshToken) {
      clearRefreshCookie(res);
      return res.status(401).json({
        error: 'INVALID_TOKEN',
        message: 'Refresh token is required.',
      });
    }

    validateRequest(refreshSchema, { refreshToken: rawRefreshToken });
    const payload = verifyRefreshToken(rawRefreshToken);
    const incomingHash = hashRefreshToken(rawRefreshToken);
    const now = new Date();

    const rotation = await prisma.$transaction(async (tx) => {
      const session = await tx.refreshSession.findUnique({
        where: { tokenHash: incomingHash },
      });

      if (!session || session.userId !== payload.userId || session.expiresAt <= now) {
        return { outcome: 'INVALID' as const };
      }

      if (session.revokedAt) {
        // Reuse detected: revoke entire token family immediately
        await tx.refreshSession.updateMany({
          where: { familyId: session.familyId, revokedAt: null },
          data: { revokedAt: now },
        });
        return { outcome: 'REUSED' as const };
      }

      const user = await tx.user.findUnique({
        where: { id: payload.userId },
        include: {
          userRoles: { include: { role: { select: { key: true, isStaffRole: true } } } },
        },
      });

      if (!user || user.deletedAt) {
        await tx.refreshSession.update({
          where: { id: session.id },
          data: { revokedAt: now },
        });
        return { outcome: 'INVALID' as const };
      }

      if (user.status === 'SUSPENDED') {
        await tx.refreshSession.updateMany({
          where: { userId: user.id, revokedAt: null },
          data: { revokedAt: now },
        });
        return { outcome: 'SUSPENDED' as const };
      }

      const roleKey = resolveUserRoleKey(user.userRoles);
      const nextRefreshToken = generateRefreshToken({
        userId: user.id,
        email: user.email,
        role: roleKey,
      });
      const nextExpiresAt = getRefreshExpiryDate();
      const nextSession = await tx.refreshSession.create({
        data: {
          userId: user.id,
          familyId: session.familyId,
          tokenHash: hashRefreshToken(nextRefreshToken),
          userAgent: (req.get('user-agent') || '').slice(0, 500) || null,
          ipAddress: (req.ip || '').slice(0, 64) || null,
          expiresAt: nextExpiresAt,
        },
      });

      const revokedPrev = await tx.refreshSession.updateMany({
        where: { id: session.id, revokedAt: null },
        data: { revokedAt: now, replacedBy: nextSession.id },
      });
      if (revokedPrev.count !== 1) {
        await tx.refreshSession.updateMany({
          where: { familyId: session.familyId, revokedAt: null },
          data: { revokedAt: now },
        });
        return { outcome: 'REUSED' as const };
      }

      const accessToken = generateAccessToken({
        userId: user.id,
        email: user.email,
        role: roleKey,
      });

      return {
        outcome: 'OK' as const,
        user,
        roleKey,
        accessToken,
        nextRefreshToken,
        nextExpiresAt,
      };
    });

    if (rotation.outcome === 'SUSPENDED') {
      clearRefreshCookie(res);
      return res.status(403).json({
        error: 'ACCOUNT_SUSPENDED',
        message: 'Your account has been suspended.',
      });
    }

    if (rotation.outcome !== 'OK') {
      clearRefreshCookie(res);
      return res.status(401).json({
        error: rotation.outcome === 'REUSED' ? 'TOKEN_REVOKED' : 'Invalid token',
        message:
          rotation.outcome === 'REUSED'
            ? 'Session expired or revoked. Please sign in again.'
            : 'Invalid or expired refresh token.',
      });
    }

    setRefreshCookie(res, rotation.nextRefreshToken, rotation.nextExpiresAt);

    res.json({
      message: 'Token refreshed successfully',
      accessToken: rotation.accessToken,
      user: formatUserResponse(rotation.user, rotation.roleKey),
      ...(isCookieOnlyTransport(req) ? {} : { refreshToken: rotation.nextRefreshToken }),
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      clearRefreshCookie(res);
      return res.status(400).json({
        error: 'Validation error',
        message: error.issues[0]?.message || 'Validation error',
        details: error.issues,
      });
    }
    clearRefreshCookie(res);
    next(error);
  }
});

router.post('/logout', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const cookieToken =
      typeof req.cookies?.[REFRESH_COOKIE_NAME] === 'string'
        ? req.cookies[REFRESH_COOKIE_NAME].trim()
        : '';
    const bodyToken =
      typeof req.body?.refreshToken === 'string' ? req.body.refreshToken.trim() : '';
    const rawRefreshToken = cookieToken || bodyToken;
    const authHeader = req.headers.authorization;

    if (!rawRefreshToken && (!authHeader || !authHeader.startsWith('Bearer '))) {
      clearRefreshCookie(res);
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'No access token provided.',
      });
    }

    const now = new Date();
    if (rawRefreshToken) {
      const tokenHash = hashRefreshToken(rawRefreshToken);
      const session = await prisma.refreshSession.findUnique({ where: { tokenHash } });
      if (session && !session.revokedAt) {
        await prisma.refreshSession.updateMany({
          where: { familyId: session.familyId, revokedAt: null },
          data: { revokedAt: now },
        });
      }
    }

    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const payload = verifyAccessToken(authHeader.substring(7));
        if (!rawRefreshToken && payload?.userId) {
          await prisma.refreshSession.updateMany({
            where: { userId: payload.userId, revokedAt: null },
            data: { revokedAt: now },
          });
        }
      } catch {
        // Allow logout to succeed even if access token is already expired when cookie/refresh was revoked
      }
    }

    clearRefreshCookie(res);
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
});

router.post('/verify-email', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token } = validateRequest(verifyEmailSchema, req.body);
    const payload = verifyEmailVerificationToken(token);

    const user = await prisma.user.findUnique({
      where: { email: payload.email },
      include: {
        userRoles: { include: { role: { select: { key: true, isStaffRole: true } } } },
      },
    });

    if (!user || user.deletedAt || user.status === 'SUSPENDED') {
      return res.status(400).json({ error: 'Invalid token', message: 'User account is unavailable.' });
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { emailVerifiedAt: new Date() },
    });

    res.json({
      message: 'Email verified successfully',
      user: formatUserResponse(updatedUser, resolveUserRoleKey(user.userRoles)),
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation error',
        message: error.issues[0]?.message || 'Validation error',
        details: error.issues,
      });
    }
    next(error);
  }
});

router.post('/forgot-password', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const env = getEnvConfig();
    const { email } = validateRequest(forgotPasswordSchema, req.body);

    if (env.NODE_ENV === 'production' && !isEmailDeliveryConfigured()) {
      return res.status(503).json({
        error: 'EMAIL_DELIVERY_NOT_CONFIGURED',
        message:
          'Password reset emails require Gmail SMTP credentials (SMTP_USER & SMTP_PASS) configured on the server.',
      });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user || user.deletedAt || user.status === 'SUSPENDED') {
      return res.json({
        message: 'If an account exists with this email, a password reset link has been sent.',
      });
    }

    const rawResetToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashPasswordResetToken(rawResetToken);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + PASSWORD_RESET_TTL_MINUTES * 60 * 1000);

    const resetTokenRow = await prisma.$transaction(async (tx) => {
      await tx.authVerificationToken.updateMany({
        where: {
          userId: user.id,
          purpose: PASSWORD_RESET_PURPOSE,
          usedAt: null,
        },
        data: { usedAt: now },
      });

      return tx.authVerificationToken.create({
        data: {
          userId: user.id,
          purpose: PASSWORD_RESET_PURPOSE,
          tokenHash,
          expiresAt,
        },
      });
    });

    const frontendOrigin = resolveFrontendOrigin(req);
    const resetUrl = `${frontendOrigin}/reset-password?token=${rawResetToken}`;

    try {
      const mailResult = await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        resetUrl,
        expiresMinutes: PASSWORD_RESET_TTL_MINUTES,
      });

      const isDevOrTest = env.NODE_ENV === 'development' || env.NODE_ENV === 'test';
      res.json({
        message: 'If an account exists with this email, a password reset link has been sent.',
        ...(isDevOrTest && mailResult.devFallback
          ? {
              _devResetUrl: resetUrl,
              _devResetToken: rawResetToken,
            }
          : {}),
      });
    } catch (sendErr) {
      await prisma.authVerificationToken
        .update({
          where: { id: resetTokenRow.id },
          data: { usedAt: new Date() },
        })
        .catch(() => {});
      throw sendErr;
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation error',
        message: error.issues[0]?.message || 'Validation error',
        details: error.issues,
      });
    }
    next(error);
  }
});

router.post('/reset-password', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token, password } = validateRequest(resetPasswordSchema, req.body);
    const tokenHash = hashPasswordResetToken(token);
    const now = new Date();

    const tokenRecord = await prisma.authVerificationToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (
      !tokenRecord ||
      tokenRecord.purpose !== PASSWORD_RESET_PURPOSE ||
      tokenRecord.usedAt ||
      tokenRecord.expiresAt <= now
    ) {
      return res.status(400).json({
        error: 'INVALID_OR_EXPIRED_RESET_TOKEN',
        message: 'This password reset link is invalid or has expired. Please request a new one.',
      });
    }

    const user = tokenRecord.user;
    if (!user || user.deletedAt || user.status === 'SUSPENDED') {
      return res.status(400).json({
        error: 'ACCOUNT_UNAVAILABLE',
        message: 'This account is unavailable.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const consumed = await prisma.$transaction(async (tx) => {
      const marked = await tx.authVerificationToken.updateMany({
        where: { id: tokenRecord.id, usedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now },
      });
      if (marked.count !== 1) return false;

      await tx.user.update({
        where: { id: user.id },
        data: {
          passwordHash,
          emailVerifiedAt: user.emailVerifiedAt ?? now,
        },
      });

      await tx.refreshSession.updateMany({
        where: { userId: user.id, revokedAt: null },
        data: { revokedAt: now },
      });
      return true;
    });

    if (!consumed) {
      return res.status(400).json({
        error: 'INVALID_OR_EXPIRED_RESET_TOKEN',
        message: 'This password reset link is invalid or has expired. Please request a new one.',
      });
    }

    clearRefreshCookie(res);
    res.json({
      message: 'Password reset successfully. Please sign in with your new password.',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation error',
        message: error.issues[0]?.message || 'Validation error',
        details: error.issues,
      });
    }
    next(error);
  }
});

export default router;
