const AUTH_ERRORS = {
  INVALID_CREDENTIALS: { statusCode: 401, message: "Invalid email or password" },
  TOKEN_MISSING: { statusCode: 401, message: "Your token is missing" },
  TOKEN_INVALID: { statusCode: 401, message: "Your token is invalid" },
  TOKEN_EXPIRED: { statusCode: 401, message: "Your token has expired" },
  FORBIDDEN: { statusCode: 403, message: "Forbidden" }
};

module.exports = AUTH_ERRORS;
