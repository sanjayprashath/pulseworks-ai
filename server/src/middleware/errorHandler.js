const multer = require('multer');

function errorHandler(err, _req, res, _next) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File size must be 5 MB or less' });
    }
    return res.status(400).json({ error: err.message });
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: messages.join(', ') });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid resource ID' });
  }

  const status = err.statusCode || 500;
  const message = status >= 500 ? 'Internal server error' : err.message;
  if (status >= 500) {
    console.error(err);
  }
  return res.status(status).json({ error: message });
}

module.exports = errorHandler;
