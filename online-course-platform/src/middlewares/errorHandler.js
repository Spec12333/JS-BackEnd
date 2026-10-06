const AppError = require("../utils/AppError");

const notFoundHandler = (req, res, next) => {
  next(new AppError("Route not found", 404));
};

const errorHandler = (err, req, res, next) => {
  let statusCode = 500;
  let message = "Something went wrong";

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
  } else if (err.name === "SequelizeValidationError") {
    statusCode = 400;
    message = "Invalid input data";
  } else if (err.name === "SequelizeUniqueConstraintError") {
    statusCode = 409;
    message = "Resource already exists";
  } else if (err.name === "SequelizeForeignKeyConstraintError") {
    statusCode = 400;
    message = "Related resource does not exist";
  } else if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Your token is invalid";
  } else if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Your token has expired";
  }

  if (statusCode === 500) {
    console.error(message, err);
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
  });
};

module.exports = { notFoundHandler, errorHandler };
