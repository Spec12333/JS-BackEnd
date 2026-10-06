const bcrypt = require("bcrypt");
const ROLES = require("../constants/roles");
const { User } = require("../models");
const { generateToken } = require("../utils/jwt");
const USER_ERRORS = require("../constants/errors/user.errors");
const AppError = require("../utils/AppError");
const AUTH_ERRORS = require("../constants/errors/auth.errors");

const register = async (data) => {
  const { fullName, email, password } = data;

  if (password.length < 6) {
    throw new Error("Your password length should be at least 6 characters");
  }

  const existingUser = await User.findOne({
    where: {
      email,
    },
  });

  if (existingUser) {
    const { message, statusCode } = USER_ERRORS.EMAIL_EXISTS;
    throw new AppError(message, statusCode);
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = {
    fullName: fullName,
    email: email,
    password: hashedPassword,
    role: ROLES.STUDENT,
  };

  const userData = newUser.toJSON();

  delete userData.password;

  return userData;
};

const login = async (data) => {
  const { email, password } = data;

  const userExists = await User.findOne({
    where: {
      email,
    },
  });

  if (userExists === null) {
    const { message, statusCode } = AUTH_ERRORS.INVALID_CREDENTIALS;
    throw new AppError(message, statusCode);
  }

  const isPasswordValid = await bcrypt.compare(password, userExists.password);

  if (!isPasswordValid) {
    const { message, statusCode } = AUTH_ERRORS.INVALID_CREDENTIALS;
    throw new AppError(message, statusCode);
  }

  const token = generateToken({
    id: userExists.id,
    role: userExists.role,
  });

  const userData = userExists.toJSON();

  delete userExists.password;

  return userData;
};

module.exports = { register, login };
