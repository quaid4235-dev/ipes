// Public media lives on Cloudinary (full URL) or, for older uploads, on the
// API server under /uploads/... — never on the frontend (Vercel) origin.
const API_ORIGIN = 'https://ipes-diht.onrender.com';

export function getMediaUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${API_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
}
