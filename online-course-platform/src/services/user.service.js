const ROLES = require("../constants/roles");
const { User, Course } = require("../models");
const AppError = require("../utils/AppError");
const USER_ERRORS = require("../constants/errors/user.errors");

const listAllUsers = async (role) => {
  const where = {};

  if (role) {
    where.role = role;
  }

  return User.findAll({ where });
};

const showUser = async (id) => {
  const userExists = await User.findByPk(id);

  if (userExists === null) {
    const { message, statusCode } = USER_ERRORS.NOT_FOUND;
    throw new AppError(message, statusCode);
  }

  if (userExists.role === ROLES.INSTRUCTOR) {
    return User.findByPk(userExists.id, {
      include: [{ model: Course, as: "courses" }],
    });
  } else if (userExists.role === ROLES.STUDENT) {
    return User.findByPk(userExists.id, {
      include: [
        {
          model: Course,
          as: "enrolledCourses",
          through: { attributes: ["status", "progress", "enrolledAt"] },
        },
      ],
    });
  }

  return userExists;
};

const changeRole = async (id, role, user) => {
  if (!Object.values(ROLES).includes(role)) {
    const { message, statusCode } = USER_ERRORS.INVALID_ROLE;
    throw new AppError(message, statusCode);
  }

  if (Number(id) === user.id) {
    throw new AppError("You cannot change your own role", 400);
  }

  const userExists = await User.findByPk(id);

  if (userExists === null) {
    const { message, statusCode } = USER_ERRORS.NOT_FOUND;
    throw new AppError(message, statusCode);
  }

  await userExists.update({ role });

  return userExists;
};

const deleteUser = async (id, user) => {
  const userExists = await User.findByPk(id);

  if (userExists === null) {
    const { message, statusCode } = USER_ERRORS.NOT_FOUND;
    throw new AppError(message, statusCode);
  }

  if (Number(id) === user.id) {
    const {message, statusCode} = USER_ERRORS.CANNOT_DELETE_SELF;
    throw new AppError(message, statusCode);
  }

  await userExists.destroy();
};

module.exports = { listAllUsers, showUser, changeRole, deleteUser };
