const { Account, Customer } = require("../models");
const AppError = require("../utils/AppError");

const createAccount = async (body = {}) => {
  const { customerId, currency } = body;

  if (body.balance !== undefined || body.status !== undefined) {
    throw new AppError("Balance and status cannot be set manually", 400);
  }

  if (customerId === undefined || currency === undefined) {
    throw new AppError("Account must have customerId and currency", 400);
  }

  if (!Number.isInteger(customerId) || customerId < 1) {
    throw new AppError("customerId must be a positive integer", 400);
  }

  const customer = await Customer.findByPk(customerId);

  if (!customer) {
    throw new AppError(`Customer ${customerId} not found`, 404);
  }

  return Account.create({
    customer_id: customerId,
    currency: currency,
  });
};

const accountData = async (id) => {
  const account = await Account.findByPk(id, {
    include: [{ model: Customer, as: "customer" }],
  });

  if (!account) {
    throw new AppError(`Account ${id} not found`, 404);
  }

  return account;
};

const changeAccountStatus = async (id, status) => {
  if (status === undefined) {
    throw new AppError("Status is required", 400);
  }

  const account = await Account.findByPk(id);

  if (account === null) {
    throw new AppError(`Account ${id} not found`, 404);
  }

  if (account.status === status) {
    return account;
  }

  if (account.status === "closed") {
    throw new AppError(`You cannot change closed status to ${status}`, 409);
  }

  return account.update({ status });
};

// const accountDeposit = async (id, body) => {

// }

module.exports = { createAccount, accountData, changeAccountStatus, /*accountDeposit*/ };
