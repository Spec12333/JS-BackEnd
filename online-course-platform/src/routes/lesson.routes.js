const express = require('express');
const router = express.Router();
const ROLES = require('../constants/roles');
const lessonController = require('../controllers/lesson.controller');
const { authentication, authorization } = require('../middlewares/auth.middleware');

router.get('/courses/:courseId/lessons', authentication, authorization, lessonController.showCourseLessons);
router.get('/:id',authentication, authorization, lessonController.showLesson);
router.post('/courses/:courseId/lessons', authentication, authorization(ROLES.ADMIN, ROLES.INSTRUCTOR), lessonController.createLesson);
router.put('/:id', authentication, authorization(ROLES.ADMIN, ROLES.INSTRUCTOR), lessonController.updateLesson);
router.delete('/:id', authentication, authorization(ROLES.ADMIN, ROLES.INSTRUCTOR), lessonController.deleteLesson);

module.exports = router;