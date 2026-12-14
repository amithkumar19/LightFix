export class AppError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function errorHandler(err, _req, res, _next) {
  const status = err.status || 500;
  const message = status === 500 ? "Something went wrong." : err.message;
  if (status === 500) console.error(err);
  res.status(status).json({ error: message, details: err.details || undefined });
}

export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
