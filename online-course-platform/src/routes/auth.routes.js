const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const { authentication } = require("../middlewares/auth.middleware");
const {validate, registerValidate, loginValidate} = require("../middlewares/validate.middleware");

router.post("/register", validate(registerValidate) ,authController.register);
router.post("/login", validate(loginValidate) ,authController.login);
router.get("/me", authentication ,authController.getMe);

module.exports = router;
