import bcrypt from 'bcryptjs';
import Admin from '../models/Admin.js';
import { rateCount, rateHit } from '../middleware/rateLimit.js';

const DUMMY_HASH = '$2a$12$usesomesillystringfore7hnbRJHxXVLeakoG8K30oukPsA.ztMG';

export async function login(req, res, next) {
  try {
    if ((await rateCount(req, 'login', 900)) >= 5) {
      return res.status(429).json({ error: 'Too many failed attempts. Please wait 15 minutes and try again.' });
    }
    const { username = '', password = '' } = req.body || {};
    const row = await Admin.findOne({ username });
    const hash = row ? row.passwordHash : DUMMY_HASH;
    const ok = await bcrypt.compare(password, hash);
    if (ok && row) {
      req.session.regenerate(async (err) => {
        if (err) return next(err);
        req.session.adminId = String(row._id);
        row.lastLogin = new Date();
        await row.save();
        res.json({ ok: true, username: row.username });
      });
      return;
    }
    await rateHit(req, 'login');
    res.status(401).json({ error: 'Incorrect username or password.' });
  } catch (err) {
    next(err);
  }
}

export function logout(req, res) {
  req.session.destroy(() => {
    res.clearCookie('ipes_sess');
    res.json({ ok: true });
  });
}

export function me(req, res) {
  res.json({ loggedIn: !!req.session?.adminId });
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword = '', newPassword = '' } = req.body || {};
    const admin = await Admin.findById(req.session.adminId);
    if (!admin) return res.status(401).json({ error: 'Not authenticated.' });
    const ok = await bcrypt.compare(currentPassword, admin.passwordHash);
    if (!ok) return res.status(400).json({ error: 'Current password is incorrect.' });
    if (newPassword.length < 12) return res.status(400).json({ error: 'New password must be at least 12 characters.' });
    admin.passwordHash = await bcrypt.hash(newPassword, 12);
    await admin.save();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}
