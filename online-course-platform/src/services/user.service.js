const ROLES = require("../constants/roles");
const { User } = require("../models");
const USER_ERRORS = require("../constants/errors/user.errors");
const AppError = require("../utils/AppError");

const listAllUsers = async (data) => {
  const where = {};

  if (data) {
    where.data = data;
  }

  return User.findAll({ where });
};
