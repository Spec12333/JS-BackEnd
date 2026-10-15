const asyncHandler = require('../utils/asyncHandler');
const transferService = require('../services/transfer.service');

const moneyTransaction = asyncHandler(async (req, res) => {
    const result = await transferService.moneyTransaction(req.body);
    res.status(201).json({success : true, data : result});
});

module.exports = {moneyTransaction}