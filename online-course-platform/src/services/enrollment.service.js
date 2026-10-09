const ROLES = require("../constants/roles");
const AppError = require("../utils/AppError");
const { User, Course, Enrollment } = require("../models");
const COURSE_ERRORS = require("../constants/errors/course.errors");
const ENROLLMENT_ERRORS = require("../constants/errors/enrollment.errors");

const enrollCourse = async (data, user) => {
  const course = await Course.findByPk(data.courseId);

  if (course === null) {
    const { message, statusCode } = COURSE_ERRORS.NOT_FOUND;
    throw new AppError(message, statusCode);
  }

  if (course.isPublished === false) {
    const { message, statusCode } = COURSE_ERRORS.NOT_PUBLISHED;
    throw new AppError(message, statusCode);
  }

  if (course.instructorId === user.id) {
    const { message, statusCode } = ENROLLMENT_ERRORS.OWN_COURSE;
    throw new AppError(message, statusCode);
  }

  const enrollExists = await Enrollment.findOne({
    where: {
      userId: user.id,
      courseId: course.id,
    },
  });

  if (enrollExists !== null) {
    const { message, statusCode } = ENROLLMENT_ERRORS.ALREADY_ENROLLED;
    throw new AppError(message, statusCode);
  }

  const newEnroll = await Enrollment.create({
    userId: user.id,
    courseId: course.id,
  });

  return newEnroll;
};

const ownEnrollments = async (user) => {
  const userEnrollments = await Enrollment.findAll({
    where: { userId: user.id },
    include: [
      {
        model: Course,
        as: "course",
        include: [
          {
            model: User,
            as: "instructor",
            attributes: ["id", "fullName", "email"],
          },
        ],
      },
    ],
    order: [["enrolledAt", "DESC"]],
  });
  return userEnrollments;
};

const updateProgress = async (enrollId, progress, user) => {
  if (!Number.isInteger(progress) || progress < 0 || progress > 100) {
    const { message, statusCode } = ENROLLMENT_ERRORS.INVALID_PROGRESS;
    throw new AppError(message, statusCode);
  }

  const enrollExists = await Enrollment.findByPk(enrollId);

  if (enrollExists === null) {
    const { message, statusCode } = ENROLLMENT_ERRORS.NOT_FOUND;
    throw new AppError(message, statusCode);
  }

  if (enrollExists.userId !== user.id) {
    const { message, statusCode } = ENROLLMENT_ERRORS.NOT_OWNER;
    throw new AppError(message, statusCode);
  }

  if (enrollExists.status === "cancelled") {
    throw new AppError("The Enrollment is canceled", 400);
  }

  enrollExists.progress = progress;

  if (enrollExists.progress >= 100) {
    enrollExists.status = "completed";
  } else if (enrollExists.status === "completed") {
    enrollExists.status = "active";
  }

  await enrollExists.save();

  return enrollExists;
};

const deleteEnrollment = async (enrollId, user) => {
  const enrollExists = await Enrollment.findByPk(enrollId);

  if (enrollExists === null) {
    const { message, statusCode } = ENROLLMENT_ERRORS.NOT_FOUND;
    throw new AppError(message, statusCode);
  }

  if (enrollExists.userId !== user.id && user.role !== ROLES.ADMIN) {
    const { message, statusCode } = ENROLLMENT_ERRORS.NOT_OWNER;
    throw new AppError(message, statusCode);
  }

  enrollExists.status = "cancelled";
  await enrollExists.save();

  return enrollExists;
};

const showAllEnrollments = async () => {
  const enrollments = await Enrollment.findAll({
    include: [
      {
        model: User,
        as: "user",
        attributes: ["id", "fullName", "email"],
      },
      {
        model: Course,
        as: "course",
        attributes: ["id", "title", "category", "price"],
      },
    ],
    order: [["createdAt", "DESC"]],
  });

  return enrollments;
};

module.exports = {
  enrollCourse,
  ownEnrollments,
  updateProgress,
  deleteEnrollment,
  showAllEnrollments,
};
