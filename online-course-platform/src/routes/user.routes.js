const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const {authentication, authorization} = require('../middlewares/auth.middleware');
const ROLES = require('../constants/roles');

router.use(authentication, authorization(ROLES.ADMIN));

router.get('/', userController.listAllUsers);
router.get('/:id', userController.showUser);
router.patch('/:id/role', userController.changeRole);
router.delete('/:id', userController.deleteUser);


module.exports = router;