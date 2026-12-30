import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';

/**
 * Public media (post pictures/videos and instructor photos) is stored on
 * Cloudinary when it is configured, so uploads survive Render restarts and
 * redeploys (its local disk is ephemeral). Without Cloudinary credentials we
 * fall back to the local uploads/ folder for local development.
 *
 * Configure either CLOUDINARY_URL=cloudinary://<key>:<secret>@<cloud-name>
 * or CLOUDINARY_CLOUD_NAME + CLOUDINARY_API_KEY + CLOUDINARY_API_SECRET.
 */

const EXTENSIONS = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
};

export function cloudinaryConfig(env = process.env) {
  if (env.CLOUDINARY_URL) {
    try {
      const url = new URL(env.CLOUDINARY_URL);
      if (url.protocol === 'cloudinary:' && url.hostname && url.username && url.password) {
        return {
          cloudName: url.hostname,
          apiKey: decodeURIComponent(url.username),
          apiSecret: decodeURIComponent(url.password),
        };
      }
    } catch {
      // Fall through to the individual variables below.
    }
  }
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = env;
  if (CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET) {
    return { cloudName: CLOUDINARY_CLOUD_NAME, apiKey: CLOUDINARY_API_KEY, apiSecret: CLOUDINARY_API_SECRET };
  }
  return null;
}

function sign(params, apiSecret) {
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&');
  return crypto.createHash('sha1').update(`${toSign}${apiSecret}`).digest('hex');
}

async function cloudinaryRequest(config, resourceType, action, params, file) {
  const timestamp = Math.floor(Date.now() / 1000);
  const signed = { ...params, timestamp };
  const form = new FormData();
  if (file) {
    form.append('file', new Blob([file.buffer], { type: file.mimetype }), file.originalname || 'upload');
  }
  for (const [key, value] of Object.entries(signed)) form.append(key, String(value));
  form.append('api_key', config.apiKey);
  form.append('signature', sign(signed, config.apiSecret));

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${config.cloudName}/${resourceType}/${action}`,
    { method: 'POST', body: form },
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`Cloudinary ${action} failed: ${data?.error?.message || response.status}`);
  }
  return data;
}

/**
 * Store an uploaded public-media file.
 * Returns the value to save in the database: a full Cloudinary URL, or a
 * local path like "uploads/posts/<file>" when Cloudinary is not configured.
 */
export async function storePublicMedia(file, folder) {
  const config = cloudinaryConfig();
  if (!config) {
    const ext = EXTENSIONS[file.mimetype] || 'bin';
    const filename = `${crypto.randomBytes(16).toString('hex')}.${ext}`;
    const dir = path.resolve('uploads', folder);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, filename), file.buffer);
    return `uploads/${folder}/${filename}`;
  }

  const resourceType = file.mimetype.startsWith('video/') ? 'video' : 'image';
  const data = await cloudinaryRequest(
    config,
    resourceType,
    'upload',
    { folder: `ipes/${folder}`, public_id: crypto.randomBytes(16).toString('hex') },
    file,
  );
  if (!data.secure_url) throw new Error('Cloudinary upload did not return a URL.');
  return data.secure_url;
}

/** Extract { resourceType, publicId } from a Cloudinary delivery URL. */
export function parseCloudinaryUrl(value) {
  if (!value || typeof value !== 'string') return null;
  let url;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.hostname !== 'res.cloudinary.com') return null;
  const parts = url.pathname.split('/').filter(Boolean);
  // /<cloud>/<resourceType>/upload/[transformations/]v<version>/<publicId>.<ext>
  const uploadIndex = parts.indexOf('upload');
  if (uploadIndex < 1 || uploadIndex === parts.length - 1) return null;
  const resourceType = parts[uploadIndex - 1];
  let rest = parts.slice(uploadIndex + 1);
  const versionIndex = rest.findIndex((part) => /^v\d+$/.test(part));
  if (versionIndex >= 0) rest = rest.slice(versionIndex + 1);
  if (!rest.length) return null;
  const publicId = rest.join('/').replace(/\.[a-z0-9]+$/i, '');
  return { resourceType, publicId };
}

/** Delete a stored public-media value (Cloudinary URL or local path). Best-effort. */
export async function deletePublicMedia(value) {
  if (!value) return;
  const cloudinary = parseCloudinaryUrl(value);
  if (cloudinary) {
    const config = cloudinaryConfig();
    if (!config) return;
    try {
      await cloudinaryRequest(config, cloudinary.resourceType, 'destroy', {
        public_id: cloudinary.publicId,
        invalidate: 'true',
      });
    } catch {
      // Best-effort cleanup; a leftover asset is harmless.
    }
    return;
  }
  const basename = path.basename(value);
  if (/^[a-f0-9]{32}\.[a-z0-9]{3,4}$/.test(basename)) {
    const folder = value.includes('instructors') ? 'instructors' : 'posts';
    await fs.unlink(path.resolve('uploads', folder, basename)).catch(() => {});
  }
}

/** Cloudinary delivery-URL signature component for authenticated assets. */
export function signDeliveryPath(pathToSign, apiSecret) {
  const digest = crypto.createHash('sha1').update(`${pathToSign}${apiSecret}`).digest('base64');
  const urlSafe = digest.replace(/\+/g, '-').replace(/\//g, '_');
  return `s--${urlSafe.slice(0, 8)}--`;
}

const PRIVATE_PREFIX = 'cloudinary-authenticated:';

/**
 * Store a private applicant photo. On Cloudinary it is uploaded as an
 * authenticated asset (only reachable through a server-signed URL, which we
 * never expose — the admin photo endpoint streams it). Without Cloudinary
 * credentials it falls back to the local private uploads folder.
 */
export async function storePrivateMedia(file) {
  const config = cloudinaryConfig();
  const ext = EXTENSIONS[file.mimetype] || 'bin';
  if (!config) {
    const filename = `${crypto.randomBytes(16).toString('hex')}.${ext}`;
    const dir = path.resolve('uploads/applicants');
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, filename), file.buffer);
    return filename;
  }
  const data = await cloudinaryRequest(config, 'image', 'upload', {
    folder: 'ipes/applicants',
    public_id: crypto.randomBytes(16).toString('hex'),
    type: 'authenticated',
  }, file);
  if (!data.public_id) throw new Error('Cloudinary upload did not return a public ID.');
  return `${PRIVATE_PREFIX}${data.public_id}.${data.format || ext}`;
}

/** Fetch a private applicant photo stored on Cloudinary. Returns null for local values. */
export async function fetchPrivateMedia(value) {
  if (!value || !value.startsWith(PRIVATE_PREFIX)) return null;
  const config = cloudinaryConfig();
  if (!config) return null;
  const pathToSign = value.slice(PRIVATE_PREFIX.length);
  const url = `https://res.cloudinary.com/${config.cloudName}/image/authenticated/${signDeliveryPath(pathToSign, config.apiSecret)}/${pathToSign}`;
  const response = await fetch(url);
  if (!response.ok) return null;
  return {
    buffer: Buffer.from(await response.arrayBuffer()),
    contentType: response.headers.get('content-type') || 'image/jpeg',
  };
}
