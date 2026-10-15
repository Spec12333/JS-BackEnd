const AppError = require("../utils/AppError");
const { sequelize } = require('../config/database');
const { Account, Transaction, AuditLog } = require("../models");

const moneyTransaction = async (body = {}) => {
  const { fromAccountId, toAccountId, amount, reference, note } = body;

  if (
    fromAccountId === undefined ||
    toAccountId === undefined ||
    amount === undefined ||
    reference === undefined
  ) {
    throw new AppError(
      "fromAccountId, toAccountId, amount and reference are required",
      400,
    );
  }

  if (fromAccountId === toAccountId) {
    throw new AppError(
      "Source and destination accounts must be different",
      400,
    );
  }

  if (!Number.isInteger(amount) || amount <= 0) {
    throw new AppError("Amount must be a positive integer", 400);
  }

  return sequelize.transaction(async (trx) => {
    const [firstId, secondId] = [fromAccountId, toAccountId].sort(
      (a, b) => a - b,
    );

    const first = await Account.findByPk(firstId, {
      transaction: trx,
      lock: trx.LOCK.UPDATE,
    });

    const second = await Account.findByPk(secondId, {
      transaction: trx,
      lock: trx.LOCK.UPDATE,
    });

    const fromAccount = firstId === fromAccountId ? first : second;
    const toAccount = firstId === fromAccountId ? second : first;

    if (!fromAccount) {
      throw new AppError(`Account ${fromAccountId} not found`, 404);
    }

    if (!toAccount) {
      throw new AppError(`Account ${toAccountId} not found`, 404);
    }

    if (fromAccount.status !== "active") {
      throw new AppError(`Source account is ${fromAccount.status}`, 409);
    }

    if (toAccount.status !== "active") {
      throw new AppError(`Destination account is ${toAccount.status}`, 409);
    }

    if (fromAccount.currency !== toAccount.currency) {
      throw new AppError(
        `Currency mismatch: ${fromAccount.currency} to ${toAccount.currency}`,
        409,
      );
    }

    if (BigInt(fromAccount.getDataValue("balance")) < BigInt(amount)) {
      throw new AppError("Insufficient funds", 409);
    }

    await fromAccount.decrement("balance", { by: amount, transaction: trx });
    await toAccount.increment("balance", { by: amount, transaction: trx });

    const transaction = await Transaction.create(
      {
        type: "transfer",
        from_account_id: fromAccountId,
        to_account_id: toAccountId,
        amount,
        reference,
        note,
      },
      { transaction: trx },
    );

    await AuditLog.create(
      {
        action: "transfer",
        meta: { fromAccountId, toAccountId, amount, reference },
      },
      { transaction: trx },
    );

    await fromAccount.reload({ transaction: trx });
    await toAccount.reload({ transaction: trx });

    return { transaction, fromAccount, toAccount };
  });
};

module.exports = { moneyTransaction };
