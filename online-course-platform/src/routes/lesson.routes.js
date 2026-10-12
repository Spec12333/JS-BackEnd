const express = require('express');
const router = express.Router();
const ROLES = require('../constants/roles');
const lessonController = require('../controllers/lesson.controller');
const { authentication, authorization } = require('../middlewares/auth.middleware');
const { validate, idParamValidate, updateLessonValidate } = require('../middlewares/validate.middleware');

router.get('/:id', authentication, validate(idParamValidate, "params"), lessonController.showLesson);
router.put('/:id', authentication, authorization(ROLES.ADMIN, ROLES.INSTRUCTOR), validate(idParamValidate, "params"), validate(updateLessonValidate), lessonController.updateLesson);
router.delete('/:id', authentication, authorization(ROLES.ADMIN, ROLES.INSTRUCTOR), validate(idParamValidate, "params"), lessonController.deleteLesson);

module.exports = router;
