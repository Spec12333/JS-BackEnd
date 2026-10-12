const ROLES = require("../constants/roles");
const AppError = require("../utils/AppError");
const { User, Course, Lesson } = require("../models");
const COURSE_ERRORS = require("../constants/errors/course.errors");

const createCourse = async (user, data) => {
  const { title, description, category, level, price, isPublished } = data;

  const newCourse = await Course.create({
    title: title,
    description: description,
    category: category,
    level: level,
    price: price,
    isPublished: isPublished,
    instructorId: user.id,
  });

  return newCourse;
};

const showCourse = async (id, user) => {
  const course = await Course.findByPk(id, {
    include: [
      {
        model: User,
        as: "instructor",
        attributes: ["id", "fullName", "email"],
      },
      {
        model: Lesson,
        as: "lessons",
      },
    ],
    order: [[{ model: Lesson, as: "lessons" }, "order", "ASC"]],
  });

  if (course === null) {
    const { message, statusCode } = COURSE_ERRORS.NOT_FOUND;
    throw new AppError(message, statusCode);
  }

  if (course.isPublished === false) {
    const isOwner = user !== undefined && user.id === course.instructorId;
    const isAdmin = user !== undefined && user.role === ROLES.ADMIN;

    if (!isOwner && !isAdmin) {
      const { message, statusCode } = COURSE_ERRORS.NOT_PUBLISHED;
      throw new AppError(message, statusCode);
    }
  }
  return course;
};

const showAllCourses = async (filters = {}) => {
  const where = { isPublished: true };

  if (filters.category) {
    where.category = filters.category;
  }

  if (filters.level) {
    where.level = filters.level;
  }

  const courses = await Course.findAll({
    where,
    include: [
      {
        model: User,
        as: "instructor",
        attributes: ["id", "fullName", "email"],
      },
      {
        model: Lesson,
        as: "lessons",
        attributes: ["id"],
      },
    ],
    order: [["createdAt", "DESC"]],
  });

  return courses.map((course) => {
    const plainCourse = course.toJSON();
    plainCourse.lessonsCount = plainCourse.lessons.length;
    delete plainCourse.lessons;
    return plainCourse;
  });
};

const ownCourses = async (user) => {
  const courses = await Course.findAll({
    where: { instructorId: user.id },
    include: [
      {
        model: Lesson,
        as: "lessons",
        attributes: ["id"],
      },
    ],
    order: [["createdAt", "DESC"]],
  });

  return courses.map((course) => {
    const plainCourse = course.toJSON();
    plainCourse.lessonsCount = plainCourse.lessons.length;
    delete plainCourse.lessons;
    return plainCourse;
  });
};

const updateCourse = async (id, data, user) => {
  const course = await Course.findByPk(id);

  if (course === null) {
    const { message, statusCode } = COURSE_ERRORS.NOT_FOUND;
    throw new AppError(message, statusCode);
  }

  if (course.instructorId !== user.id && user.role !== ROLES.ADMIN) {
    const { message, statusCode } = COURSE_ERRORS.NOT_OWNER;
    throw new AppError(message, statusCode);
  }

  const { title, description, category, level, price, isPublished } = data;

  const newCourse = {};
  if (title !== undefined) newCourse.title = title;
  if (description !== undefined) newCourse.description = description;
  if (category !== undefined) newCourse.category = category;
  if (level !== undefined) newCourse.level = level;
  if (price !== undefined) newCourse.price = price;
  if (isPublished !== undefined) newCourse.isPublished = isPublished;

  await course.update(newCourse);

  return course;
};

const deleteCourse = async (id, user) => {
  const course = await Course.findByPk(id);

  if (course === null) {
    const { message, statusCode } = COURSE_ERRORS.NOT_FOUND;
    throw new AppError(message, statusCode);
  }

  if (course.instructorId !== user.id && user.role !== ROLES.ADMIN) {
    const { message, statusCode } = COURSE_ERRORS.NOT_OWNER;
    throw new AppError(message, statusCode);
  }

  await course.destroy();
};

const enrolledStudents = async (id, user) => {
  const course = await Course.findByPk(id);

  if (course === null) {
    const { message, statusCode } = COURSE_ERRORS.NOT_FOUND;
    throw new AppError(message, statusCode);
  }

  if (course.instructorId !== user.id && user.role !== ROLES.ADMIN) {
    const { message, statusCode } = COURSE_ERRORS.NOT_OWNER;
    throw new AppError(message, statusCode);
  }

  return Course.findByPk(id, {
    include: [
      {
        model: User,
        as: "students",
        attributes: ["id", "fullName", "email"],
        through: {
          attributes: ["status", "progress", "enrolledAt"],
        },
      },
    ],
  });
};

module.exports = {
  createCourse,
  showCourse,
  showAllCourses,
  ownCourses,
  updateCourse,
  deleteCourse,
  enrolledStudents,
};
