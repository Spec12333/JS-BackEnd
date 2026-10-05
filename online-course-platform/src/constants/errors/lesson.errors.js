const LESSON_ERRORS = {
  NOT_FOUND: { statusCode: 404, message: "The lesson is not found" },
  ORDER_EXISTS: { statusCode: 409, message: "A lesson with this order already exists in the course" },
  NOT_ENROLLED: { statusCode: 403, message: "You must be enrolled in this course to access its lessons" },
  INVALID_DURATION: { statusCode: 400, message: "The provided lesson duration is invalid." }
};

module.exports = LESSON_ERRORS;
