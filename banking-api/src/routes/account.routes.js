const express = require("express");
const router = express.Router();
const accountController = require("../controllers/account.controller");

router.post("/", accountController.createAccount);
router.get("/:id", accountController.accountData);
router.patch("/:id/status", accountController.accountStatusChange);
router.post("/:id/deposit", accountController.accountDeposit);
router.post("/:id/withdraw", accountController.accountWithdraw);

module.exports = router;
