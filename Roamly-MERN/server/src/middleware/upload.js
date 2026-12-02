import multer from 'multer';
import crypto from 'node:crypto';

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, 'uploads'),
  filename: (_req, file, callback) => {
    const safeExtension = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }[file.mimetype] || '.img';
    callback(null, `${crypto.randomUUID()}${safeExtension}`);
  }
});

function imageOnly(_req, file, callback) {
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.mimetype)) {
    return callback(new Error('Only JPG, PNG and WEBP images are allowed.'));
  }
  callback(null, true);
}

export const uploadImages = multer({
  storage,
  fileFilter: imageOnly,
  limits: { fileSize: 5 * 1024 * 1024, files: 5 }
});
