const userService = require("../services/user.service");
const asyncHandler = require("../utils/asyncHandler");

const listAllUsers = asyncHandler(async (req, res) => {
  const result = await userService.listAllUsers(req.query.role);
  res.status(200).json({ success: true, data: result });
});

const showUser = asyncHandler(async (req, res) => {
  const result = await userService.showUser(req.params.id);
  res.status(200).json({ success: true, data: result });
});

const changeRole = asyncHandler(async (req, res) => {
  const result = await userService.changeRole(
    req.params.id,
    req.body.role,
    req.user,
  );
  res.status(200).json({ success: true, data: result });
});

const deleteUser = asyncHandler(async (req, res) => {
  const result = await userService.deleteUser(req.params.id, req.user);
  res.status(200).json({ success: true, message: "User deleted" });
});

module.exports = { listAllUsers, showUser, changeRole, deleteUser };
