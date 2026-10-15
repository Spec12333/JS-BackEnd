const asyncHandler = require("../utils/asyncHandler");
const accountService = require("../services/account.service");

const createAccount = asyncHandler(async (req, res) => {
  const result = await accountService.createAccount(req.body);
  res.status(201).json({ success: true, data: result });
});

const accountData = asyncHandler(async (req, res) => {
  const result = await accountService.accountData(req.params.id);
  res.status(200).json({ success: true, data: result });
});

const accountStatusChange = asyncHandler(async (req, res) => {
  const result = await accountService.changeAccountStatus(
    req.params.id,
    req.body.status,
  );
  res.status(200).json({ success: true, data: result });
});

const accountDeposit = asyncHandler(async (req, res) => {
  const result = await accountService.accountDeposit(req.params.id, req.body);
  res.status(201).json({ success: true, data: result });
});

const accountWithdraw = asyncHandler(async (req, res) => {
  const result = await accountService.accountWithdraw(req.params.id, req.body);
  res.status(201).json({ success: true, data: result });
});

module.exports = {
  createAccount,
  accountData,
  accountStatusChange,
  accountDeposit,
  accountWithdraw,
};
