import crypto from 'crypto';

/** Ensures the session has a CSRF token; exposes it at GET /api/csrf-token. Mirrors app/security.php's csrf_token(). */
export function ensureCsrfToken(req, res, next) {
  if (!req.session.csrf) req.session.csrf = crypto.randomBytes(32).toString('hex');
  next();
}

/** Requires a matching X-CSRF-Token header on state-changing requests. Mirrors csrf_check(). */
export function requireCsrf(req, res, next) {
  const sent = req.get('X-CSRF-Token');
  const have = req.session?.csrf;
  const ok = sent && have && sent.length === have.length &&
    crypto.timingSafeEqual(Buffer.from(sent), Buffer.from(have));
  if (!ok) {
    return res.status(419).json({ error: 'Your session expired or the request was invalid. Please reload and try again.' });
  }
  next();
}
