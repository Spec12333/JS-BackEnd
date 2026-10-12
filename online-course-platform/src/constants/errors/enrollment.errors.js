const ENROLLMENT_ERRORS = {
  NOT_FOUND: { statusCode: 404, message: "The enrollment is not found" },
  ALREADY_ENROLLED: { statusCode: 409, message: "The enrollment already exists" },
  OWN_COURSE: { statusCode: 400, message: "Can not enroll in your own course" },
  INVALID_PROGRESS: { statusCode: 400, message: "The enrollment progress data is invalid" },
  NOT_OWNER: { statusCode: 403, message: "You are not owner of enrollment" },
  CANCELLED: { statusCode: 400, message: "A cancelled enrollment cannot be updated" },
};

module.exports = ENROLLMENT_ERRORS;
