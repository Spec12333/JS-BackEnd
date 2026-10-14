const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const Account = sequelize.define(
  "Account",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    customer_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "customers",
        key: "id",
      },
    },
    currency: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        isIn: [["AMD", "USD", "EUR"]],
      },
    },
    balance: {
      type: DataTypes.BIGINT,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0,
      },
    },
    status: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: "active",
      validate: {
        isIn: [["active", "frozen", "closed"]],
      },
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: sequelize.fn("NOW"),
    },
  },
  {
    tableName: "accounts",
    timestamps: false,
  },
);

module.exports = Account;
