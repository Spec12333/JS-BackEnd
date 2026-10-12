const app = require("./app");
const { sequelize, ensureDatabaseExists } = require("./config/database");
require("./models");
const { PORT, NODE_ENV } = require("./config/env");

const start = async () => {
  try {
    await ensureDatabaseExists();
    await sequelize.authenticate();
    console.log("Database Connected");
    const isDev = NODE_ENV === "development";
    await sequelize.sync(isDev ? { alter: true } : {});
    console.log(`Models synchronized (${isDev ? "alter" : "safe"} mode)`);
    app.listen(PORT, () => {
      console.log(`Server is running on ${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server: ", err.message);
    process.exit(1);
  }
};

start();
