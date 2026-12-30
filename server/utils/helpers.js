import Setting from '../models/Setting.js';

let settingsCache = null;
export async function getSettings() {
  if (settingsCache === null) {
    try {
      const rows = await Setting.find().lean();
      settingsCache = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    } catch {
      settingsCache = {};
    }
  }
  return settingsCache;
}
export function invalidateSettingsCache() { settingsCache = null; }
export async function getSetting(key, def = '') {
  const s = await getSettings();
  return s[key] ?? def;
}

export async function waNumber() {
  const n = await getSetting('whatsapp_main', '+92 309 5599544');
  return n.replace(/\D+/g, '');
}
/** WhatsApp link with a correctly URL-encoded prefilled message. */
export async function waLink(course = '', mode = '') {
  let msg = 'Hello IPES, I would like to enquire';
  if (course) msg += ` about ${course}`;
  if (mode) msg += ` (${mode} classes)`;
  msg += '. Please share the fees, duration and class timings.';
  const num = await waNumber();
  return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
}
export const telHref = (n) => `tel:+${String(n).replace(/\D+/g, '')}`;

export async function hoursRows() {
  const raw = await getSetting('hours', '');
  return raw.split(/\r?\n/).filter((l) => l.trim() !== '').map((line) => {
    const [day = '', time = ''] = line.split('|');
    return [day.trim(), time.trim()];
  });
}

export function initials(name) {
  const cleaned = String(name).replace(/\b(Dr|Prof)\.?\s+/gi, '').replace(/\(.*?\)/g, '');
  const parts = cleaned.trim().split(/\s+/);
  const first = (parts[0] || '').slice(0, 1);
  const last = (parts[parts.length - 1] || '').slice(0, 1);
  return (first + last).toUpperCase();
}

export function fmtDate(dt, opts = {}) {
  if (!dt) return '';
  const d = new Date(dt);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Karachi', ...opts });
}

export function slugify(s) {
  const slug = String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return slug || 'post';
}

export function excerpt(s, n = 160) {
  const clean = String(s || '').replace(/\s+/g, ' ').trim();
  return clean.length > n ? `${clean.slice(0, n - 1)}…` : clean;
}

export function publicPostMediaUrl(p) {
  if (!p.mediaType || p.mediaType === 'none' || !p.mediaFile) return null;
  if (/^https?:\/\//.test(p.mediaFile)) return p.mediaFile; // Cloudinary URL
  if (p.mediaFile.startsWith('uploads/')) return `/${p.mediaFile}`;
  return `/uploads/posts/${p.mediaFile}`; // legacy bare filename
}
