const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const Transaction = sequelize.define(
  "Transaction",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    type: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        isIn: [["deposit", "withdraw", "transfer"]],
      },
    },
    from_account_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: "accounts",
        key: "id",
      },
    },
    to_account_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: "accounts",
        key: "id",
      },
    },
    amount: {
      type: DataTypes.BIGINT,
      allowNull: false,
      validate: {
        min: 1,
      },
    },
    reference: {
      type: DataTypes.TEXT,
      allowNull: false,
      unique: true,
    },
    note: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: sequelize.fn("NOW"),
    },
  },
  {
    tableName: "transactions",
    timestamps: false,
    validate: {
      validAccounts() {
        const from = this.from_account_id;
        const to = this.to_account_id;

        if (this.type === "deposit") {
          if (to == null || from != null) {
            throw new Error(
              "Deposit requires to_account_id and from_account_id must be NULL",
            );
          }
        }

        if (this.type === "withdraw") {
          if (from == null || to != null) {
            throw new Error(
              "Withdraw requires from_account_id and to_account_id must be NULL",
            );
          }
        }

        if (this.type === "transfer") {
          if (from == null || to == null) {
            throw new Error(
              "Transfer requires both from_account_id and to_account_id",
            );
          }

          if (Number(from) === Number(to)) {
            throw new Error("Transfer accounts must be different");
          }
        }
      },
    },
  },
);

module.exports = Transaction;
