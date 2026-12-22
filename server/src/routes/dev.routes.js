const express = require("express");
const { seedDatabase } = require("../seed");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

// Wipes and reseeds the database, so it is admin-only, opt-in, and never
// available in production.
router.post("/reset", requireAuth, requireRole("admin"), async (_req, res) => {
  if (process.env.NODE_ENV === "production" || process.env.ALLOW_DEMO_RESET !== "true") {
    return res.status(403).json({ error: "Demo reset is disabled on this server." });
  }
  await seedDatabase({ force: true });
  res.json({ ok: true });
});

module.exports = router;
