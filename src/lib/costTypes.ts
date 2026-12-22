export type Unit = "kg" | "g" | "l" | "ml" | "pc";

export interface PriceItem {
  id: string;
  label: string;
  unitPrice: number;
  baseUnit: "kg" | "l" | "pc";
  category: "protein" | "produce" | "pantry" | "dairy" | "bakery";
}

export interface Ingredient {
  id: string;
  qty: number;
  unit: Unit;
}

export interface CostedIngredient {
  id: string;
  label: string;
  qty: number;
  unit: Unit;
  cost: number;
}

export interface CostEstimate {
  lines: CostedIngredient[];
  subtotal: number;
  low: number;
  high: number;
  perServingLow: number;
  perServingHigh: number;
  topDriver: string | null;
}

export interface MealPreset {
  id: string;
  name: string;
  servings: number;
  note: string;
  ingredients: Ingredient[];
}
