import multer from 'multer';
import path from 'path';
import crypto from 'crypto';
import fs from 'fs';

const IMG_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const VIDEO_TYPES = { 'video/mp4': 'mp4', 'video/webm': 'webm' };

function mb(key, def) { return Math.max(1, parseInt(process.env[key], 10) || def) * 1024 * 1024; }

/** Random-named storage under destDir, mirroring app/upload.php's save_upload(). Real MIME is checked by fileFilter. */
function storageFor(destDir) {
  return multer.diskStorage({
    destination: (req, file, cb) => {
      fs.mkdirSync(destDir, { recursive: true });
      cb(null, destDir);
    },
    filename: (req, file, cb) => {
      const allowed = { ...IMG_TYPES, ...VIDEO_TYPES };
      const ext = allowed[file.mimetype] || 'bin';
      cb(null, `${crypto.randomBytes(16).toString('hex')}.${ext}`);
    },
  });
}

function fileFilterFor(allowed) {
  return (req, file, cb) => {
    if (!allowed[file.mimetype]) return cb(new Error('This file type is not allowed.'));
    cb(null, true);
  };
}

export const uploadApplicantPhoto = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: mb('MAX_PHOTO_MB', 3) },
  fileFilter: fileFilterFor(IMG_TYPES),
});

// Public media is held in memory, then stored on Cloudinary (see
// utils/mediaStorage.js) so it survives Render restarts/redeploys.
export const uploadInstructorPhoto = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: mb('MAX_PHOTO_MB', 3) },
  fileFilter: fileFilterFor(IMG_TYPES),
});

export const uploadPostMedia = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: Math.max(mb('MAX_POST_IMAGE_MB', 6), mb('MAX_POST_VIDEO_MB', 100)) },
  fileFilter: fileFilterFor({ ...IMG_TYPES, ...VIDEO_TYPES }),
});

export function safeUnlink(dir, file) {
  if (file && /^[a-f0-9]{32}\.[a-z0-9]{3,4}$/.test(path.basename(file))) {
    fs.unlink(path.join(dir, path.basename(file)), () => {});
  }
}
