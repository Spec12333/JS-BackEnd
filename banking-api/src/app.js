const express = require("express");
const routes = require("./routes");
const { errorHandler, notFoundHandler } = require("./middlewares/errorHandler");

const app = express();

app.use(express.json());

app.use("/api", routes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
