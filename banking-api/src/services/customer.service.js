const { Customer, Account } = require("../models");
const AppError = require("../utils/AppError");

const normalizeEmail = (email) => {
  return typeof email === "string" ? email.trim().toLowerCase() : email;
};

const createCustomer = async (body = {}) => {
  const { full_name, phone } = body;
  const email = normalizeEmail(body.email);

  if (full_name === undefined) {
    throw new AppError("Customer must have a name", 400);
  }

  if (email === undefined) {
    throw new AppError("Customer must have an email", 400);
  }

  const existingCustomer = await Customer.findOne({ where: { email } });

  if (existingCustomer) {
    throw new AppError("Customer with that email already exists", 409);
  }

  return Customer.create({ full_name, email, phone });
};

const getCustomerId = async (id) => {
  const customer = await Customer.findByPk(id, {
    include: [
      {
        model: Account,
        as: "accounts",
      },
    ],
  });

  if (customer === null) {
    throw new AppError(`Customer with this ${id}, is not found`, 404);
  }

  return customer;
};

module.exports = { createCustomer, getCustomerId };
