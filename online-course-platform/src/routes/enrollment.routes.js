const express = require('express');
const router = express.Router();
const ROLES = require('../constants/roles');
const enrollmentController = require('../controllers/enrollment.controller');
const { authentication, authorization } = require('../middlewares/auth.middleware');
const { validate, enrollValidate, idParamValidate, progressValidate } = require('../middlewares/validate.middleware');

router.post('/', authentication, authorization(ROLES.STUDENT), validate(enrollValidate), enrollmentController.enrollCourse);
router.get('/me', authentication, authorization(ROLES.STUDENT), enrollmentController.ownEnrollments);
router.patch('/:id/progress', authentication, authorization(ROLES.STUDENT), validate(idParamValidate, "params"), validate(progressValidate), enrollmentController.updateProgress);
router.delete('/:id', authentication, authorization(ROLES.ADMIN, ROLES.STUDENT), validate(idParamValidate, "params"), enrollmentController.deleteEnrollment);
router.get('/', authentication, authorization(ROLES.ADMIN), enrollmentController.showAllEnrollments);

module.exports = router;