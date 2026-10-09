const express = require('express');
const router = express.Router();
const ROLES = require('../constants/roles');
const enrollmentController = require('../controllers/enrollment.controller');
const { authentication, authorization } = require('../middlewares/auth.middleware');

router.post('/', authentication, authorization(ROLES.STUDENT), enrollmentController.enrollCourse);
router.get('/me', authentication, authorization(ROLES.STUDENT), enrollmentController.ownEnrollments);
router.patch('/:id/progress', authentication, authorization(ROLES.STUDENT), enrollmentController.updateProgress);
router.delete('/:id', authentication, authorization(ROLES.ADMIN, ROLES.STUDENT), enrollmentController);
router.get('/', authentication, authorization(ROLES.ADMIN), enrollmentController.showAllEnrollments);

module.exports = router;