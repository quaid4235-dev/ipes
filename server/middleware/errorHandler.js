import multer from 'multer';

/** Mirrors app/bootstrap.php's exception handler: log details, never leak them to the client. */
export function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  console.error('IPES error:', err);
  if (err instanceof multer.MulterError) {
    return res.status(413).json({ error: 'The file is larger than the server allows.' });
  }
  const status = err.status || 500;
  const message = process.env.APP_ENV === 'local' ? err.message : 'We could not complete your request. Please try again in a few minutes.';
  res.status(status).json({ error: message });
}
