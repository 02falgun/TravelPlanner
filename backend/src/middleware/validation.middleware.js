function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      return res.status(400).json({
        code: "VALIDATION_ERROR",
        message: "Invalid request",
        details: result.error.issues,
      });
    }

    req.validated = result.data;
    return next();
  };
}

module.exports = { validate };
