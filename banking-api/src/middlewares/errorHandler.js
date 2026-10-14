const AppError = require("../utils/AppError");

const notFoundHandler = (req, res, next) => {
  next(new AppError("Route not found", 404));
};

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = 500;
  let message = "Something went wrong";
  let details = null;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    details = err.details;
  } else if (err.name === "SequelizeValidationError") {
    statusCode = 400;
    message = "Invalid input data";
  } else if (err.name === "SequelizeUniqueConstraintError") {
    statusCode = 409;
    message = "Resource already exists";
  } else if (err.name === "SequelizeForeignKeyConstraintError") {
    statusCode = 400;
    message = "Related resource does not exist";
  }

  if (statusCode === 500) {
    console.error(`[${req.method} ${req.originalUrl}]`, err);
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
  });
};

module.exports = { notFoundHandler, errorHandler };
