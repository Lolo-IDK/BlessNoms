const express = require("express");
const { PRICE_INDEX, MEAL_PRESETS, estimateCost } = require("../lib/costEngine");

const router = express.Router();
const UNITS = ["kg", "g", "l", "ml", "pc"];

router.get("/config", (_req, res) => {
  res.json({ priceIndex: PRICE_INDEX, presets: MEAL_PRESETS });
});

router.post("/estimate", (req, res) => {
  const { ingredients, servings } = req.body ?? {};

  if (!Array.isArray(ingredients) || ingredients.length === 0) {
    return res
      .status(400)
      .json({ error: "Add at least one ingredient to estimate a meal." });
  }
  if (ingredients.length > 40) {
    return res.status(400).json({ error: "Estimate at most 40 ingredients at once." });
  }

  const parsedServings = Number(servings);
  if (!Number.isFinite(parsedServings) || parsedServings < 1) {
    return res.status(400).json({ error: "Servings must be at least one." });
  }

  const parsed = [];
  for (const ingredient of ingredients) {
    const qty = Number(ingredient?.qty);
    const unit = ingredient?.unit;
    if (!PRICE_INDEX.some((item) => item.id === ingredient?.id)) {
      return res
        .status(400)
        .json({ error: `Unknown ingredient: ${ingredient?.id ?? "missing"}.` });
    }
    if (!Number.isFinite(qty) || qty <= 0 || qty > 5000) {
      return res.status(400).json({ error: "Ingredient quantities must be positive." });
    }
    if (!UNITS.includes(unit)) {
      return res.status(400).json({ error: `Unknown unit: ${unit ?? "missing"}.` });
    }
    parsed.push({ id: ingredient.id, qty, unit });
  }

  res.json({ estimate: estimateCost(parsed, parsedServings) });
});

module.exports = router;
