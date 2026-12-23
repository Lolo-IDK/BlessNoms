const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { signToken, requireAuth } = require("../middleware/auth");
const { userJSON } = require("../serializers");

const router = express.Router();
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post("/register", async (req, res) => {
  const { name, email, password, role, organization, area, phone } = req.body ?? {};

  // Recipients sign up as individuals; donors must name their business.
  const orgName = organization?.trim() || (role === "recipient" ? name?.trim() : "");
  if (!name?.trim() || !email?.trim() || !orgName || !area?.trim()) {
    return res
      .status(400)
      .json({ error: "Name, email, business name (donors) and area are required." });
  }
  if (!EMAIL_PATTERN.test(email.trim())) {
    return res.status(400).json({ error: "That email address doesn't look right." });
  }
  if (!password || String(password).length < 8) {
    return res
      .status(400)
      .json({ error: "Choose a password with at least 8 characters." });
  }
  if (!["donor", "recipient"].includes(role)) {
    return res.status(403).json({
      error:
        "Coordinator accounts are provisioned by the network. Register as a donor or recipient.",
    });
  }

  const phoneDigits = String(phone ?? "").replace(/\D/g, "").length;
  if (!phone?.trim() || !/^\+?[0-9\s()-]+$/.test(phone.trim()) || phoneDigits < 8 || phoneDigits > 15) {
    return res
      .status(400)
      .json({ error: "Enter a valid phone number, for example +60 12-345 6789." });
  }

  const existing = await User.findOne({ email: email.trim().toLowerCase() });
  if (existing) {
    return res
      .status(409)
      .json({ error: "An account already uses that email. Try signing in." });
  }

  const user = await User.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash: await bcrypt.hash(String(password), 10),
    role,
    organization: orgName,
    area: area.trim(),
    phone: phone.trim(),
    verified: role !== "donor",
  });

  return res.status(201).json({
    token: signToken(user),
    user: userJSON(user, { includeContact: true }),
  });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email?.trim() || !password) {
    return res.status(400).json({ error: "Enter your email and password." });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  const valid = user ? await bcrypt.compare(String(password), user.passwordHash) : false;
  if (!user || !valid) {
    return res.status(401).json({ error: "Email or password is incorrect." });
  }

  return res.json({
    token: signToken(user),
    user: userJSON(user, { includeContact: true }),
  });
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: userJSON(req.user, { includeContact: true }) });
});

module.exports = router;