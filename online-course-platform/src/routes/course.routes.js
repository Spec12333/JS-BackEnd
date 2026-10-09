const express = require('express');
const router = express.Router();
const ROLES = require('../constants/roles');
const courseController = require('../controllers/course.controller');
const { authorization, authentication } = require('../middlewares/auth.middleware');

router.get('/', courseController.showAllCourses);
router.get('/my', authentication, authorization(ROLES.INSTRUCTOR), courseController.ownCourses);
router.get('/:id', courseController.showCourse);
router.post('/', authentication, authorization(ROLES.INSTRUCTOR, ROLES.ADMIN), courseController.createCourse);
router.put('/:id', authentication, authorization(ROLES.INSTRUCTOR, ROLES.ADMIN), courseController.updateCourse);
router.delete('/:id', authentication, authorization(ROLES.INSTRUCTOR, ROLES.ADMIN), courseController.deleteCourse);
router.get('/:id/students', authentication, authorization(ROLES.INSTRUCTOR, ROLES.ADMIN), courseController.enrolledStudents);

module.exports = router;