const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const {authentication, authorization} = require('../middlewares/auth.middleware');

router.use(authentication, authorization(ROLES.ADMIN));

router.get('/', userController.listAllUsers);
router.get('/:id');
router.patch('/:id/role');
router.delete('/:id');


module.exports = router;