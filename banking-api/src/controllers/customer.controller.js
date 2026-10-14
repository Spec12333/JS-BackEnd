const asyncHandler = require('../utils/asyncHandler');
const customerService = require('../services/customer.service');

const createCustomer = asyncHandler(async (req, res) => {
    const result = await customerService.createCustomer(req.body);
    res.status(201).json({success : true, data : result});
})

const customerData = asyncHandler(async (req, res) => {
    const result = await customerService.getCustomerId(req.params.id);
    res.status(200).json({success : true, data : result});
})

module.exports = {createCustomer, customerData};