const express = require("express");
const User = require("../models/User");
const { requireAuth } = require("../middleware/auth");
const { userJSON } = require("../serializers");

const router = express.Router();

// Admins see contact details; everyone else gets the organisation directory.
router.get("/", requireAuth, async (req, res) => {
  const includeContact = req.user.role === "admin";
  const users = await User.find().sort({ role: 1, name: 1 });
  res.json({ users: users.map((user) => userJSON(user, { includeContact })) });
});

module.exports = router;
