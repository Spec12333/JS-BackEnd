const AppError = require("../utils/AppError");

const PG_ERRORS = {
  "22003": [400, "Numeric value is out of range"],
  "22P02": [400, "Invalid value format"],
  "23514": [409, "Operation violates a database constraint"],
  "40001": [409, "Concurrent update conflict, please retry"],
  "40P01": [409, "Concurrent update conflict, please retry"],
};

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
  } else if (err.name === "SequelizeDatabaseError" && PG_ERRORS[err.parent?.code]) {
    [statusCode, message] = PG_ERRORS[err.parent.code];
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
