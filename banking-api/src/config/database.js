const env = require("./env");
const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(env.DB_NAME, env.DB_USER, env.DB_PASSWORD, {
  port: env.DB_PORT,
  host: env.DB_HOST,
  dialect: env.DB_DIALECT,
});

const ensureDatabaseExists = async () => {
  const creatorSequelize = new Sequelize(
    "postgres",
    env.DB_USER,
    env.DB_PASSWORD,
    {
      host: env.DB_HOST,
      port: env.DB_PORT,
      dialect: env.DB_DIALECT,
      logging: false,
    },
  );

  try {
    const [results] = await creatorSequelize.query(
      "SELECT 1 FROM pg_database WHERE datname = $dbName",
      { bind: { dbName: env.DB_NAME } },
    );

    if (results.length === 0) {
      await creatorSequelize.query(`CREATE DATABASE "${env.DB_NAME}"`);
      console.log(`Database "${env.DB_NAME}" created`);
    } else {
      console.log(`Database "${env.DB_NAME}" already exists`);
    }
  } finally {
    await creatorSequelize.close();
  }
};

module.exports = { sequelize, ensureDatabaseExists };
