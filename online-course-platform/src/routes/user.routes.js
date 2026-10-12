const express = require('express');
const router = express.Router();
const ROLES = require('../constants/roles');
const userController = require('../controllers/user.controller');
const {authentication, authorization} = require('../middlewares/auth.middleware');
const { validate, idParamValidate, changeRoleValidate } = require('../middlewares/validate.middleware');

router.use(authentication, authorization(ROLES.ADMIN));

router.get('/', userController.listAllUsers);
router.get('/:id', validate(idParamValidate, "params"), userController.showUser);
router.patch('/:id/role', validate(idParamValidate, "params"), validate(changeRoleValidate), userController.changeRole);
router.delete('/:id', validate(idParamValidate, "params"), userController.deleteUser);


module.exports = router;