const { User } = require("../models");
const AppError = require("../utils/AppError");
const { verifyToken } = require("../utils/jwt");
const AUTH_ERRORS = require("../constants/errors/auth.errors");

const authentication = async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    const { message, statusCode } = AUTH_ERRORS.TOKEN_MISSING;
    return next(new AppError(message, statusCode));
  }

  const token = header.split(" ")[1];

  let payload;
  try {
    payload = verifyToken(token);
  } catch (err) {
    const error =
      err.name === "TokenExpiredError"
        ? AUTH_ERRORS.TOKEN_EXPIRED
        : AUTH_ERRORS.TOKEN_INVALID;
    return next(new AppError(error.message, error.statusCode));
  }

  try {
    const user = await User.findByPk(payload.id);

    if (!user) {
      const { message, statusCode } = AUTH_ERRORS.TOKEN_INVALID;
      return next(new AppError(message, statusCode));
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

const authorization = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      const { message, statusCode } = AUTH_ERRORS.TOKEN_MISSING;
      return next(new AppError(message, statusCode));
    }
    if (!allowedRoles.includes(req.user.role)) {
      const { message, statusCode } = AUTH_ERRORS.FORBIDDEN;
      return next(new AppError(message, statusCode));
    }
    next();
  };
};

const optionalAuth = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return next();
  try {
    const payload = verifyToken(header.split(" ")[1]);
    req.user = await User.findByPk(payload.id);
  } catch {}
  next();
};

module.exports = { authentication, authorization, optionalAuth };
