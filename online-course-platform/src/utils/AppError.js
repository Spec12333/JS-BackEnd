class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = statusCode >= 500 ? "error" : "fail";
    this.isOperational = true; // an expecred error not a bug
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
