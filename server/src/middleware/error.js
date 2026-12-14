export class AppError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function errorHandler(err, req, res, _next) {
  const status = err.status || (err.name === "MulterError" ? 400 : 500);
  // Rejected uploads must drain the request body before responding, or the next keep-alive request is corrupted.
  if (status < 500 && req.readableEnded === false) {
    req.resume();
    res.set("Connection", "close");
  }
  const message = status === 500 ? "Something went wrong." : err.message;
  if (status === 500) {
    const safe = String(err?.stack || err)
      .replace(/(postgres(?:ql)?:\/\/)[^@\s]+@/gi, "$1***@")
      .replace(/(token=)[^\s&]+/gi, "$1***");
    console.error(safe);
  }
  res.status(status).json({ error: message, details: err.details || undefined });
}

export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
