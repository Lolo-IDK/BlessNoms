function notFound(req, res) {
  res.status(404).json({ error: `No route for ${req.method} ${req.originalUrl}` });
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err.name === "ValidationError") {
    const first = Object.values(err.errors)[0];
    return res.status(400).json({ error: first?.message ?? "Invalid data." });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ error: "That identifier is not valid." });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern ?? {})[0] ?? "value";
    return res.status(409).json({ error: `That ${field} is already in use.` });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body must be valid JSON." });
  }

  console.error("[api]", err);
  return res.status(500).json({ error: "Something went wrong on the server." });
}

module.exports = { notFound, errorHandler };
