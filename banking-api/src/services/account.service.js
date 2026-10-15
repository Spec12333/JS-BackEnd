const { sequelize } = require("../config/database");
const { Account, Customer, Transaction, AuditLog } = require("../models");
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

const accountDeposit = async (id, { amount, reference, note }) => {
  return sequelize.transaction(async (t) => {
    const account = await Account.findByPk(id, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (account === null) {
      throw new AppError(`Account ${id} is not found`, 404);
    }

    if (account.status !== "active") {
      throw new AppError(`Account is ${account.status}`, 409);
    }

    await account.increment("balance", { by: amount, transaction: t });

    const transaction = await Transaction.create(
      { type: "deposit", to_account_id: id, amount, reference, note },
      { transaction: t },
    );

    await AuditLog.create(
      { action : "deposit", meta : {accountId : id, amount, reference}},
      { transaction : t}
    );

    await account.reload({ transaction: t });

    return { transaction, account };
  });
};

const accountWithdraw = async (id, { amount, reference, note }) => {
  return sequelize.transaction(async (t) => {
    const account = await Account.findByPk(id, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (account === null) {
      throw new AppError(`Account ${id}, is not found`, 404);
    }

    if (account.status !== "active") {
      throw new AppError(`Account is ${account.status}`, 409);
    }

    if (BigInt(account.getDataValue("balance")) < BigInt(amount)) {
      throw new AppError("Insufficient funds", 409);
    }

    await account.decrement("balance", { by: amount, transaction: t });

    const transaction = await Transaction.create(
      { type: "withdraw", from_account_id: id, amount, reference, note },
      { transaction: t },
    );

    await AuditLog.create(
      { action: "withdraw", meta: { accountId: id, amount, reference } },
      { transaction: t },
    );

    await account.reload({ transaction: t });

    return { transaction, account };
  });
};

module.exports = {
  createAccount,
  accountData,
  changeAccountStatus,
  accountDeposit,
  accountWithdraw,
};
