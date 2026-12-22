const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const authRoutes = require("./routes/auth.routes");
const usersRoutes = require("./routes/users.routes");
const storesRoutes = require("./routes/stores.routes");
const listingsRoutes = require("./routes/listings.routes");
const reservationsRoutes = require("./routes/reservations.routes");
const costRoutes = require("./routes/cost.routes");
const devRoutes = require("./routes/dev.routes");
const { notFound, errorHandler } = require("./middleware/error");

function createApp() {
  const app = express();

  const origins = (process.env.CLIENT_ORIGIN || "http://127.0.0.1:5173,http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({ origin: origins }));
  app.use(express.json({ limit: "256kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "blessnoms-api" });
  });

  // Slow down password guessing on sign-in and registration.
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: Number(process.env.AUTH_RATE_LIMIT) || 30,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { error: "Too many attempts. Please wait a few minutes and try again." },
  });

  // Only sign-in and registration are limited (not /me, which runs on every page
  // load), and only failed attempts count.
  app.use("/api/auth/login", authLimiter);
  app.use("/api/auth/register", authLimiter);
  app.use("/api/auth", authRoutes);
  app.use("/api/users", usersRoutes);
  app.use("/api/stores", storesRoutes);
  app.use("/api/listings", listingsRoutes);
  app.use("/api/reservations", reservationsRoutes);
  app.use("/api/cost", costRoutes);
  app.use("/api/dev", devRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
