import crypto from 'crypto';
import RateLimit from '../models/RateLimit.js';

/** Hashes the client IP + a server-side pepper, mirroring app/security.php's client_ip_hash(). */
function clientIpHash(req) {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  return crypto.createHash('sha256').update(`${ip}|${process.env.MONGO_URI || 'ipes'}`).digest('hex');
}

export async function rateCount(req, bucket, windowSeconds) {
  const since = new Date(Date.now() - windowSeconds * 1000);
  return RateLimit.countDocuments({ bucket, ipHash: clientIpHash(req), createdAt: { $gt: since } });
}
export async function rateHit(req, bucket) {
  await RateLimit.create({ bucket, ipHash: clientIpHash(req) });
}

/**
 * Express middleware factory: rejects with 429 once `max` hits occur in `windowSeconds` for this bucket.
 * Use directly on routes that need a flat limit (e.g. login); the certificate-verify route checks the
 * bound dynamically from .env, so it calls rateCount/rateHit itself instead of using this factory.
 */
export function rateLimit(bucket, max, windowSeconds) {
  return async (req, res, next) => {
    try {
      const count = await rateCount(req, bucket, windowSeconds);
      if (count >= max) {
        return res.status(429).json({ error: 'Too many attempts. Please wait and try again.' });
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}
