const { Sequelize } = require("sequelize");
const env = require("./env");

const sequelize = new Sequelize(
  env.DB_NAME, 
  env.DB_USER, 
  env.DB_PASSWORD, 
  {
  port: env.DB_PORT,
  host: env.DB_HOST,
  dialect: env.DB_DIALECT,
  logging: console.log,
});

module.exports = sequelize;
