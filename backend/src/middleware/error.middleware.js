function notFoundHandler(req, res) {
  res.status(404).json({ code: "NOT_FOUND", message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(error, req, res, _next) {
  // eslint-disable-next-line no-console
  console.error(error);
  const status = error.statusCode || 500;
  res.status(status).json({
    code: error.code || "INTERNAL_SERVER_ERROR",
    message: error.message || "Something went wrong",
    requestId: req.id,
  });
}

module.exports = { notFoundHandler, errorHandler };
