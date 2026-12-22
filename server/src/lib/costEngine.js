const PRICE_INDEX = [
  { id: "chicken", label: "Chicken, whole", unitPrice: 11.5, baseUnit: "kg", category: "protein" },
  { id: "chicken-breast", label: "Chicken breast", unitPrice: 18.9, baseUnit: "kg", category: "protein" },
  { id: "prawns", label: "Prawns, medium", unitPrice: 34, baseUnit: "kg", category: "protein" },
  { id: "kembung", label: "Ikan kembung", unitPrice: 14, baseUnit: "kg", category: "protein" },
  { id: "sardines", label: "Sardines, canned", unitPrice: 9.5, baseUnit: "kg", category: "protein" },
  { id: "eggs", label: "Eggs, grade C", unitPrice: 0.48, baseUnit: "pc", category: "protein" },
  { id: "tofu", label: "Tofu, firm", unitPrice: 6, baseUnit: "kg", category: "protein" },
  { id: "rice", label: "Rice, local white", unitPrice: 3.9, baseUnit: "kg", category: "pantry" },
  { id: "flour", label: "Wheat flour", unitPrice: 3.2, baseUnit: "kg", category: "pantry" },
  { id: "bread-flour", label: "Bread flour", unitPrice: 4.1, baseUnit: "kg", category: "pantry" },
  { id: "sugar", label: "Caster sugar", unitPrice: 3.6, baseUnit: "kg", category: "pantry" },
  { id: "palm-sugar", label: "Palm sugar", unitPrice: 7, baseUnit: "kg", category: "pantry" },
  { id: "oil", label: "Cooking oil", unitPrice: 8.5, baseUnit: "kg", category: "pantry" },
  { id: "butter", label: "Butter, unsalted", unitPrice: 32, baseUnit: "kg", category: "dairy" },
  { id: "milk", label: "Fresh milk", unitPrice: 7.2, baseUnit: "l", category: "dairy" },
  { id: "cream", label: "UHT cream", unitPrice: 14, baseUnit: "l", category: "dairy" },
  { id: "coconut-milk", label: "Coconut milk", unitPrice: 9.8, baseUnit: "l", category: "dairy" },
  { id: "condensed-milk", label: "Condensed milk", unitPrice: 10.5, baseUnit: "l", category: "dairy" },
  { id: "yeast", label: "Instant yeast", unitPrice: 45, baseUnit: "kg", category: "bakery" },
  { id: "chocolate", label: "Couverture chocolate", unitPrice: 42, baseUnit: "kg", category: "bakery" },
  { id: "curry-paste", label: "Curry paste", unitPrice: 18, baseUnit: "kg", category: "pantry" },
  { id: "soy", label: "Light soy sauce", unitPrice: 9, baseUnit: "l", category: "pantry" },
  { id: "tomato", label: "Tomatoes", unitPrice: 6.5, baseUnit: "kg", category: "produce" },
  { id: "onion", label: "Onions, big", unitPrice: 5.2, baseUnit: "kg", category: "produce" },
  { id: "carrot", label: "Carrots", unitPrice: 4.8, baseUnit: "kg", category: "produce" },
  { id: "potato", label: "Potatoes", unitPrice: 4.2, baseUnit: "kg", category: "produce" },
  { id: "sawi", label: "Sawi / mustard greens", unitPrice: 5.5, baseUnit: "kg", category: "produce" },
  { id: "banana", label: "Bananas", unitPrice: 4.5, baseUnit: "kg", category: "produce" },
  { id: "cucumber", label: "Cucumber", unitPrice: 4, baseUnit: "kg", category: "produce" },
];

const MEAL_PRESETS = [
  {
    id: "chicken-rice",
    name: "Chicken Rice",
    servings: 40,
    note: "Hainanese-style poached chicken with cucumber and rice.",
    ingredients: [
      { id: "chicken", qty: 6, unit: "kg" },
      { id: "rice", qty: 4, unit: "kg" },
      { id: "cucumber", qty: 1.5, unit: "kg" },
      { id: "onion", qty: 1, unit: "kg" },
      { id: "oil", qty: 0.5, unit: "kg" },
      { id: "soy", qty: 0.4, unit: "l" },
    ],
  },
  {
    id: "croissants",
    name: "Butter croissant batch",
    servings: 48,
    note: "Tous les Jours style laminated dough, 48 pieces.",
    ingredients: [
      { id: "bread-flour", qty: 2, unit: "kg" },
      { id: "butter", qty: 1.2, unit: "kg" },
      { id: "sugar", qty: 0.25, unit: "kg" },
      { id: "milk", qty: 0.6, unit: "l" },
      { id: "yeast", qty: 0.03, unit: "kg" },
      { id: "eggs", qty: 3, unit: "pc" },
    ],
  },
  {
    id: "veg-curry",
    name: "Vegetable Curry",
    servings: 30,
    note: "Coconut curry with potato, carrot and tofu for a food bank run.",
    ingredients: [
      { id: "potato", qty: 3, unit: "kg" },
      { id: "carrot", qty: 2, unit: "kg" },
      { id: "onion", qty: 1.5, unit: "kg" },
      { id: "coconut-milk", qty: 2, unit: "l" },
      { id: "curry-paste", qty: 0.6, unit: "kg" },
      { id: "tofu", qty: 1, unit: "kg" },
      { id: "oil", qty: 0.4, unit: "kg" },
    ],
  },
  {
    id: "banana-loaf",
    name: "Banana Loaf",
    servings: 20,
    note: "Rescued overripe bananas from the day-end shelf.",
    ingredients: [
      { id: "flour", qty: 2.5, unit: "kg" },
      { id: "banana", qty: 2, unit: "kg" },
      { id: "butter", qty: 0.8, unit: "kg" },
      { id: "sugar", qty: 1, unit: "kg" },
      { id: "eggs", qty: 12, unit: "pc" },
    ],
  },
];

const priceById = (id) => PRICE_INDEX.find((item) => item.id === id);

function toBase(qty, unit, base) {
  if (unit === base) return qty;
  if (base === "kg" && unit === "g") return qty / 1000;
  if (base === "l" && unit === "ml") return qty / 1000;
  return qty;
}

function estimateCost(ingredients, servings, wasteFactor = 0.08) {
  const lines = [];

  for (const ingredient of ingredients) {
    const item = priceById(ingredient.id);
    if (!item) continue;
    const cost = toBase(ingredient.qty, ingredient.unit, item.baseUnit) * item.unitPrice;
    lines.push({
      id: item.id,
      label: item.label,
      qty: ingredient.qty,
      unit: ingredient.unit,
      cost,
    });
  }

  const subtotal = lines.reduce((sum, line) => sum + line.cost, 0);
  const adjusted = subtotal * (1 + wasteFactor);
  const low = adjusted * 0.9;
  const high = adjusted * 1.12;
  const safeServings = Math.max(1, servings);
  const top = [...lines].sort((a, b) => b.cost - a.cost)[0];

  return {
    lines: lines.sort((a, b) => b.cost - a.cost),
    subtotal,
    low,
    high,
    perServingLow: low / safeServings,
    perServingHigh: high / safeServings,
    topDriver: top ? top.label : null,
  };
}

module.exports = { PRICE_INDEX, MEAL_PRESETS, priceById, estimateCost };
