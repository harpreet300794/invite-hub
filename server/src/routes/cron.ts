import { Router, Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import { prisma } from '../lib/prisma';
import { expireStaleCheckouts } from '../modules/checkout/checkoutService';
import { purgeExpiredRateLimitEntries } from '../lib/pgRateLimitStore';

const router = Router();

function verifyCronSecret(req: Request): boolean {
  const configured = (process.env.CRON_SECRET || '').trim();
  if (!configured || configured.length < 16) return false;

  const authHeader = String(req.headers.authorization || '').trim();
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const headerSecret = String(req.headers['x-cron-secret'] || '').trim();
  const provided = bearer || headerSecret;
  if (!provided) return false;

  const expectedDigest = crypto.createHash('sha256').update(configured).digest();
  const actualDigest = crypto.createHash('sha256').update(provided).digest();
  return crypto.timingSafeEqual(expectedDigest, actualDigest);
}

/**
 * POST/GET /api/cron/maintenance
 * Protected by `CRON_SECRET` (`Authorization: Bearer <secret>` or `x-cron-secret`).
 * Runs serverless maintenance sweepers that replace `setInterval` timers on Vercel.
 */
async function handleMaintenance(req: Request, res: Response, next: NextFunction) {
  try {
    if (!verifyCronSecret(req)) {
      return res.status(401).json({
        error: 'UNAUTHORIZED',
        message: 'Invalid or missing CRON_SECRET',
      });
    }

    const now = new Date();
    const expiredCheckouts = await expireStaleCheckouts(prisma, now);
    const purgedRateLimits = await purgeExpiredRateLimitEntries(prisma);

    return res.json({
      success: true,
      ranAt: now.toISOString(),
      expiredCheckouts,
      purgedRateLimits,
    });
  } catch (error) {
    return next(error);
  }
}

router.get('/maintenance', handleMaintenance);
router.post('/maintenance', handleMaintenance);

export default router;
