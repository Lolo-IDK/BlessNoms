const test = require("node:test");
const assert = require("node:assert/strict");
const { PRICE_INDEX, MEAL_PRESETS, estimateCost } = require("../src/lib/costEngine");

const close = (actual, expected, eps = 1e-9) =>
  assert.ok(Math.abs(actual - expected) < eps, `${actual} !~ ${expected}`);

test("prices a single ingredient from the price index", () => {
  const rice = PRICE_INDEX.find((i) => i.id === "rice");
  const result = estimateCost([{ id: "rice", qty: 2, unit: "kg" }], 4);
  close(result.subtotal, 2 * rice.unitPrice);
  assert.equal(result.lines.length, 1);
});

test("converts grams to kilograms and millilitres to litres", () => {
  const kg = estimateCost([{ id: "rice", qty: 1, unit: "kg" }], 1).subtotal;
  const g = estimateCost([{ id: "rice", qty: 1000, unit: "g" }], 1).subtotal;
  close(kg, g);
  const l = estimateCost([{ id: "milk", qty: 1, unit: "l" }], 1).subtotal;
  const ml = estimateCost([{ id: "milk", qty: 1000, unit: "ml" }], 1).subtotal;
  close(l, ml);
});

test("range applies the 8% waste allowance, then -10% / +12%", () => {
  const { subtotal, low, high } = estimateCost([{ id: "rice", qty: 10, unit: "kg" }], 10);
  close(low, subtotal * 1.08 * 0.9);
  close(high, subtotal * 1.08 * 1.12);
  assert.ok(low < high);
});

test("per-serving cost is the range divided by servings", () => {
  const r = estimateCost([{ id: "rice", qty: 10, unit: "kg" }], 20);
  close(r.perServingLow, r.low / 20);
  close(r.perServingHigh, r.high / 20);
});

test("servings below one are treated as one", () => {
  const r = estimateCost([{ id: "rice", qty: 1, unit: "kg" }], 0);
  close(r.perServingLow, r.low);
});

test("reports the biggest cost driver and sorts lines by cost", () => {
  const r = estimateCost(
    [
      { id: "rice", qty: 1, unit: "kg" },
      { id: "prawns", qty: 1, unit: "kg" },
    ],
    2,
  );
  assert.equal(r.topDriver, "Prawns, medium");
  assert.equal(r.lines[0].id, "prawns");
});

test("skips unknown ingredients and handles an empty list", () => {
  const r = estimateCost([{ id: "unicorn", qty: 1, unit: "kg" }], 1);
  assert.equal(r.lines.length, 0);
  assert.equal(r.subtotal, 0);
  assert.equal(r.topDriver, null);
});

test("every preset references real ingredients and has positive servings", () => {
  for (const preset of MEAL_PRESETS) {
    assert.ok(preset.servings > 0, preset.id);
    for (const ing of preset.ingredients) {
      assert.ok(PRICE_INDEX.some((p) => p.id === ing.id), `${preset.id}: ${ing.id}`);
    }
    assert.ok(estimateCost(preset.ingredients, preset.servings).subtotal > 0);
  }
});
