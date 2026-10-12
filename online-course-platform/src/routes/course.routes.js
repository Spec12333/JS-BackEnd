const express = require('express');
const router = express.Router();
const ROLES = require('../constants/roles');
const courseController = require('../controllers/course.controller');
const lessonController = require('../controllers/lesson.controller')
const { authorization, authentication, optionalAuth } = require('../middlewares/auth.middleware');
const { validate, idParamValidate, createCourseValidate, courseIdParamValidate, updateCourseValidate, createLessonValidate } = require('../middlewares/validate.middleware');

router.get('/', optionalAuth, courseController.showAllCourses);
router.get('/my', authentication, authorization(ROLES.INSTRUCTOR), courseController.ownCourses);
router.get('/:id', validate(idParamValidate, "params"), optionalAuth, courseController.showCourse);
router.post('/', authentication, authorization(ROLES.INSTRUCTOR, ROLES.ADMIN), validate(createCourseValidate), courseController.createCourse);
router.put('/:id', authentication, authorization(ROLES.INSTRUCTOR, ROLES.ADMIN), validate(idParamValidate, "params"), validate(updateCourseValidate), courseController.updateCourse);
router.delete('/:id', authentication, authorization(ROLES.INSTRUCTOR, ROLES.ADMIN), validate(idParamValidate, "params"), courseController.deleteCourse);
router.get('/:id/students', authentication, authorization(ROLES.INSTRUCTOR, ROLES.ADMIN), validate(idParamValidate, "params"), courseController.enrolledStudents);

router.get('/:courseId/lessons', authentication, validate(courseIdParamValidate, "params"), lessonController.showCourseLessons);
router.post('/:courseId/lessons', authentication, authorization(ROLES.INSTRUCTOR, ROLES.ADMIN), validate(courseIdParamValidate, "params"), validate(createLessonValidate), lessonController.createLesson);

module.exports = router;