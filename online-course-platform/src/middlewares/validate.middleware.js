const Joi = require("joi");
const ROLES = require("../constants/roles");
const AppError = require("../utils/AppError");
const VALIDATION_ERRORS = require("../constants/errors/validation.errors");

const validate =(schema, source = "body") => (req, res, next) => {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });

    if (error) {
      const details = error.details.map((d) => d.message).join(", ");
      const { message, statusCode } = VALIDATION_ERRORS.VALIDATION_FAILED;
      return next(new AppError(`${message}: ${details}`, statusCode));
    }

    req[source] = value;
    next();
};

const registerValidate = Joi.object({
  fullName: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().trim().email().required(),
  password: Joi.string().min(6).required(),
});

const loginValidate = Joi.object({
  email: Joi.string().trim().email().required(),
  password: Joi.string().required(),
});

const createCourseValidate = Joi.object({
  title: Joi.string().trim().min(3).max(150).required(),
  description: Joi.string().trim().required(),
  category: Joi.string().trim().required(),
  level: Joi.string().valid("beginner", "intermediate", "advanced"),
  price: Joi.number().min(0).required(),
  isPublished: Joi.boolean(),
});

const updateCourseValidate = Joi.object({
  title: Joi.string().trim().min(3).max(150),
  description: Joi.string().trim(),
  category: Joi.string().trim(),
  level: Joi.string().valid("beginner", "intermediate", "advanced"),
  price: Joi.number().min(0),
  isPublished: Joi.boolean(),
}).min(1);

const createLessonValidate = Joi.object({
  title: Joi.string().trim().required(),
  content: Joi.string().trim().required(),
  videoUrl: Joi.string().trim().uri(),
  duration: Joi.number().integer().min(1).required(),
  order: Joi.number().integer().min(1).required(),
});

const updateLessonValidate = Joi.object({
  title: Joi.string().trim(),
  content: Joi.string().trim(),
  videoUrl: Joi.string().trim().uri(),
  duration: Joi.number().integer().min(1),
  order: Joi.number().integer().min(1),
}).min(1);

const enrollValidate = Joi.object({
  courseId: Joi.number().integer().min(1).required(),
});

const progressValidate = Joi.object({
  progress: Joi.number().integer().min(0).max(100).required(),
});

const changeRoleValidate = Joi.object({
  role: Joi.string()
    .valid(...Object.values(ROLES))
    .required(),
});

const idParamValidate = Joi.object({
  id: Joi.number().integer().min(1).required(),
});

const courseIdParamValidate = Joi.object({
  courseId: Joi.number().integer().min(1).required(),
});

module.exports = {
  validate,
  registerValidate,
  loginValidate,
  createCourseValidate,
  updateCourseValidate,
  createLessonValidate,
  updateLessonValidate,
  enrollValidate,
  progressValidate,
  changeRoleValidate,
  idParamValidate,
  courseIdParamValidate
};
