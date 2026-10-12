const ROLES = require("../constants/roles");
const AppError = require("../utils/AppError");
const { Lesson, Course, Enrollment } = require("../models");
const LESSON_ERRORS = require("../constants/errors/lesson.errors");
const COURSE_ERRORS = require("../constants/errors/course.errors");

const showCourseLessons = async (id, user) => {
  const course = await Course.findByPk(id);

  if (course === null) {
    const { message, statusCode } = COURSE_ERRORS.NOT_FOUND;
    throw new AppError(message, statusCode);
  }

  const enrollment = await Enrollment.findOne({
    where: {
      userId: user.id,
      courseId: course.id,
      status: ["active", "completed"],
    },
  });

  if (
    course.instructorId !== user.id &&
    user.role !== ROLES.ADMIN &&
    enrollment === null
  ) {
    const { message, statusCode } = LESSON_ERRORS.NOT_ENROLLED;
    throw new AppError(message, statusCode);
  }

  return Lesson.findAll({
    where: {
      courseId: id,
    },
    order: [["order", "ASC"]],
  });
};

const showLesson = async (id, user) => {
  const lesson = await Lesson.findByPk(id, {
    include: [{ model: Course, as: "course" }],
  });

  if (lesson === null) {
    const { message, statusCode } = LESSON_ERRORS.NOT_FOUND;
    throw new AppError(message, statusCode);
  }

  const enrollment = await Enrollment.findOne({
    where: {
      userId: user.id,
      courseId: lesson.courseId,
      status: ["active", "completed"],
    },
  });

  if (
    lesson.course.instructorId !== user.id &&
    user.role !== ROLES.ADMIN &&
    enrollment == null
  ) {
    const { message, statusCode } = LESSON_ERRORS.NOT_ENROLLED;
    throw new AppError(message, statusCode);
  }

  return lesson;
};

const createLesson = async (id, data, user) => {
  const course = await Course.findByPk(id);

  if (course === null) {
    const { message, statusCode } = COURSE_ERRORS.NOT_FOUND;
    throw new AppError(message, statusCode);
  }

  if (course.instructorId !== user.id && user.role !== ROLES.ADMIN) {
    const { message, statusCode } = COURSE_ERRORS.NOT_OWNER;
    throw new AppError(message, statusCode);
  }

  const { title, content, videoUrl, duration, order } = data;

  const orderExists = await Lesson.findOne({
    where: {
      courseId: id,
      order: order,
    },
  });

  if (orderExists !== null) {
    const { message, statusCode } = LESSON_ERRORS.ORDER_EXISTS;
    throw new AppError(message, statusCode);
  }

  const newLesson = await Lesson.create({
    title: title,
    content: content,
    videoUrl: videoUrl,
    duration: duration,
    order: order,
    courseId: id,
  });

  return newLesson;
};

const updateLesson = async (id, data, user) => {
  const lesson = await Lesson.findByPk(id, {
    include: [{ model: Course, as: "course" }],
  });

  if (lesson === null) {
    const { message, statusCode } = LESSON_ERRORS.NOT_FOUND;
    throw new AppError(message, statusCode);
  }

  if (lesson.course.instructorId !== user.id && user.role !== ROLES.ADMIN) {
    const { message, statusCode } = COURSE_ERRORS.NOT_OWNER;
    throw new AppError(message, statusCode);
  }

  const { title, content, videoUrl, duration, order } = data;

  if (lesson.order !== order && order !== undefined) {
    const orderExists = await Lesson.findOne({
      where: {
        courseId: lesson.courseId,
        order: order,
      },
    });

    if (orderExists !== null) {
      const { message, statusCode } = LESSON_ERRORS.ORDER_EXISTS;
      throw new AppError(message, statusCode);
    }
  }

  const newLesson = {};
  if (title !== undefined) newLesson.title = title;
  if (content !== undefined) newLesson.content = content;
  if (videoUrl !== undefined) newLesson.videoUrl = videoUrl;
  if (duration !== undefined) newLesson.duration = duration;
  if (order !== undefined) newLesson.order = order;

  await lesson.update(newLesson);

  return lesson;
};

const deleteLesson = async (id, user) => {
  const lesson = await Lesson.findByPk(id, {
    include: [{ model: Course, as: "course" }],
  });

  if (lesson === null) {
    const { message, statusCode } = LESSON_ERRORS.NOT_FOUND;
    throw new AppError(message, statusCode);
  }

  if (lesson.course.instructorId !== user.id && user.role !== ROLES.ADMIN) {
    const { message, statusCode } = COURSE_ERRORS.NOT_OWNER;
    throw new AppError(message, statusCode);
  }

  await lesson.destroy();
};

module.exports = {
  showCourseLessons,
  showLesson,
  createLesson,
  updateLesson,
  deleteLesson,
};
