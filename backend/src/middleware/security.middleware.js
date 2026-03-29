const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");

function applySecurityMiddleware(app) {
  app.use(helmet());
  app.use(morgan("dev"));
  app.use(cookieParser());
}

module.exports = { applySecurityMiddleware };
