const Account = require("./account.model");
const Customer = require("./customer.model");
const AuditLog = require("./auditLog.model");
const Transaction = require("./transaction.model");

Customer.hasMany(Account, {
  foreignKey: "customer_id",
  as: "accounts",
  onDelete: "RESTRICT",
});

Account.belongsTo(Customer, {
  foreignKey: "customer_id",
  as: "customer",
});

Account.hasMany(Transaction, {
  foreignKey: "from_account_id",
  as: "outgoingTransactions",
  onDelete: "RESTRICT",
});

Transaction.belongsTo(Account, {
  foreignKey: "from_account_id",
  as: "fromAccount",
});

Account.hasMany(Transaction, {
  foreignKey: "to_account_id",
  as: "incomingTransactions",
  onDelete: "RESTRICT",
});

Transaction.belongsTo(Account, {
  foreignKey: "to_account_id",
  as: "toAccount",
});

module.exports = {
  Account,
  Customer,
  AuditLog,
  Transaction,
};
