const { generateToken, verifyToken } = require("../utils/jwt");

const authentication = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header) {
    return res.status(401).json({ error: "Json token is required" });
  }

  const token = header.split(" ")[1];

  try {
    req.user = verifyToken(token);
    next();
  } catch {
    return res.status(401).json({ error: "Invalid Token" });
  }
};

const authorization = (...ROLES) => {
  return (req, res, next) => {
    if (!ROLES.includes(req.user.role)) {
      return res.status(403).json({ error: "Forbidden" });
    }
    next();
  };
};

module.exports = { authentication, authorization };
