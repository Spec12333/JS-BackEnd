const userService = require("../services/user.service");
const asyncHandler = require("../utils/asyncHandler");

const listAllUsers = asyncHandler(async (req, res) => {
  const result = await userService.listAllUsers(req.body.role);
  res.status(200).json({ success: true, data: result });
});


module.exports = {
    listAllUsers
}