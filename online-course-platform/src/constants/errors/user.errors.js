const USER_ERRORS = {
  NOT_FOUND: { statusCode: 404, message: "The user is not found" },
  EMAIL_EXISTS: { statusCode: 409, message: "Email already exists" },
  INVALID_ROLE: { statusCode: 400, message: "The role is invalid" },
  CANNOT_DELETE_SELF: { statusCode: 400, message: "You can not delete yourself" },
  PASSWORD_TOO_SHORT: { statusCode: 400, message: "Password must be at least 6 characters" },
  CANNOT_CHANGE_OWN_ROLE: { statusCode: 400, message: "You can not change your own role" }
};

module.exports = USER_ERRORS;
