import { useEffect, useState } from "react";
import { Minus, Plus, Sparkles, Trash2, TrendingDown } from "lucide-react";
import {
  type CostEstimate,
  type Ingredient,
  type MealPreset,
  type PriceItem,
  type Unit,
} from "../lib/costTypes";
import { api } from "../lib/api";
import { formatRM } from "../lib/format";

export function CostEstimator() {
  const [priceIndex, setPriceIndex] = useState<PriceItem[]>([]);
  const [presets, setPresets] = useState<MealPreset[]>([]);
  const [configError, setConfigError] = useState("");
  const [presetId, setPresetId] = useState("");
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [servings, setServings] = useState(40);
  const [adding, setAdding] = useState("chicken-breast");
  const [estimate, setEstimate] = useState<CostEstimate | null>(null);
  const [estimating, setEstimating] = useState(false);
  const [estimateError, setEstimateError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api
      .costConfig()
      .then((config) => {
        if (cancelled) return;
        setPriceIndex(config.priceIndex);
        setPresets(config.presets);
        const first = config.presets[0];
        if (first) {
          setPresetId(first.id);
          setIngredients(first.ingredients);
          setServings(first.servings);
        }
      })
      .catch((error: Error) => {
        if (!cancelled) setConfigError(error.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (ingredients.length === 0) {
      setEstimate(null);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setEstimating(true);
      api
        .estimateCost({ ingredients, servings }, controller.signal)
        .then(({ estimate: next }) => {
          setEstimate(next);
          setEstimateError("");
        })
        .catch((error: Error) => {
          if (error.name !== "AbortError") setEstimateError(error.message);
        })
        .finally(() => setEstimating(false));
    }, 220);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [ingredients, servings]);

  const preset = presets.find((item) => item.id === presetId);
  const available = priceIndex.filter(
    (item) => !ingredients.some((ingredient) => ingredient.id === item.id),
  );
  const addSelection = available.some((item) => item.id === adding)
    ? adding
    : (available[0]?.id ?? "");

  const unitOptions = (id: string): Unit[] => {
    const item = priceIndex.find((entry) => entry.id === id);
    if (item?.baseUnit === "kg") return ["kg", "g"];
    if (item?.baseUnit === "l") return ["l", "ml"];
    return ["pc"];
  };

  const priceById = (id: string) => priceIndex.find((item) => item.id === id);
  const maxCost = estimate?.lines[0]?.cost ?? 1;

  const applyPreset = (id: string) => {
    const next = presets.find((item) => item.id === id);
    if (!next) return;
    setPresetId(id);
    setIngredients(next.ingredients);
    setServings(next.servings);
  };

  const updateQty = (id: string, qty: number) => {
    setIngredients((prev) =>
      prev.map((ingredient) =>
        ingredient.id === id
          ? { ...ingredient, qty: Number(qty.toFixed(3)) }
          : ingredient,
      ),
    );
  };

  const updateUnit = (id: string, unit: Unit) => {
    setIngredients((prev) =>
      prev.map((ingredient) =>
        ingredient.id === id ? { ...ingredient, unit } : ingredient,
      ),
    );
  };

  const addIngredient = () => {
    if (!addSelection) return;
    setIngredients((prev) => [
      ...prev,
      { id: addSelection, qty: 1, unit: unitOptions(addSelection)[0] },
    ]);
  };

  if (configError) {
    return (
      <div className="rounded-[1.75rem] border border-dashed border-line bg-white/60 p-10 text-center">
        <p className="font-display text-2xl text-forest">
          The cost service is offline
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">{configError}</p>
      </div>
    );
  }

  if (priceIndex.length === 0) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="h-72 animate-pulse rounded-[1.75rem] border border-line bg-white/50" />
        <div className="h-72 animate-pulse rounded-[1.75rem] bg-forest/20" />
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="rounded-[1.75rem] border border-line bg-white/80 p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="eyebrow">
            <Sparkles size={13} /> Meal cost estimator
          </p>
          <span className="rounded-full border border-line px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
            Klang Valley price index
          </span>
        </div>

        <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
          {presets.map((item) => (
            <button
              key={item.id}
              onClick={() => applyPreset(item.id)}
              className={`shrink-0 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                item.id === presetId
                  ? "border-forest bg-forest text-cream"
                  : "border-line bg-white text-forest/70 hover:border-forest/30"
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>

        {preset && <p className="mt-3 text-sm text-muted">{preset.note}</p>}

        <div className="mt-5 space-y-2">
          {ingredients.map((ingredient) => {
            const item = priceById(ingredient.id);
            const line = estimate?.lines.find(
              (entry) => entry.id === ingredient.id,
            );
            return (
              <div
                key={ingredient.id}
                className="flex items-center gap-2 rounded-xl border border-line/80 bg-cream/60 px-3 py-2"
              >
                <span className="flex-1 truncate text-sm text-forest">
                  {item?.label ?? ingredient.id}
                </span>
                <input
                  type="number"
                  min={0}
                  step={ingredient.unit === "pc" ? 1 : 0.1}
                  value={ingredient.qty}
                  onChange={(event) =>
                    updateQty(ingredient.id, Math.max(0, Number(event.target.value)))
                  }
                  className="w-16 rounded-lg border border-line bg-white px-2 py-1 text-right text-sm outline-none focus:border-forest/40"
                  aria-label={`${item?.label} quantity`}
                />
                <select
                  value={ingredient.unit}
                  onChange={(event) =>
                    updateUnit(ingredient.id, event.target.value as Unit)
                  }
                  className="rounded-lg border border-line bg-white px-1.5 py-1 text-xs text-muted outline-none"
                  aria-label={`${item?.label} unit`}
                >
                  {unitOptions(ingredient.id).map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
                <span className="w-16 text-right text-xs font-semibold text-forest">
                  {formatRM(line?.cost ?? 0, 0)}
                </span>
                <button
                  onClick={() =>
                    setIngredients((prev) =>
                      prev.filter((entry) => entry.id !== ingredient.id),
                    )
                  }
                  className="rounded-full p-1.5 text-muted transition hover:bg-clay/10 hover:text-clay"
                  aria-label={`Remove ${item?.label}`}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <select
            value={addSelection}
            onChange={(event) => setAdding(event.target.value)}
            className="field max-w-[15rem] flex-1 py-2 text-xs"
            aria-label="Ingredient to add"
          >
            {available.length === 0 && <option value="">All added</option>}
            {available.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
          <button
            onClick={addIngredient}
            disabled={!addSelection}
            className="btn-outline btn-sm"
          >
            <Plus size={13} /> Add ingredient
          </button>

          <div className="ml-auto flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5">
            <span className="text-[11px] uppercase tracking-[0.1em] text-muted">
              Servings
            </span>
            <button
              onClick={() => setServings((value) => Math.max(1, value - 5))}
              className="rounded-full p-1 text-forest hover:bg-forest/5"
              aria-label="Fewer servings"
            >
              <Minus size={12} />
            </button>
            <input
              type="number"
              min={1}
              value={servings}
              onChange={(event) =>
                setServings(Math.max(1, Number(event.target.value)))
              }
              className="w-10 bg-transparent text-center text-sm font-semibold text-forest outline-none"
              aria-label="Number of servings"
            />
            <button
              onClick={() => setServings((value) => value + 5)}
              className="rounded-full p-1 text-forest hover:bg-forest/5"
              aria-label="More servings"
            >
              <Plus size={12} />
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-col rounded-[1.75rem] bg-forest p-6 text-cream sm:p-7">
        <div className="flex items-center justify-between">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-cream/50">
            Estimated ingredient cost
          </p>
          {estimating && (
            <span className="text-[10px] uppercase tracking-[0.12em] text-amber">
              Estimating…
            </span>
          )}
        </div>

        {estimate ? (
          <>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-display text-4xl leading-none">
                {formatRM(estimate.low, 0)}
              </span>
              <span className="text-cream/40">–</span>
              <span className="font-display text-4xl leading-none">
                {formatRM(estimate.high, 0)}
              </span>
            </div>
            <p className="mt-2 text-sm text-cream/60">
              for {servings} servings · {formatRM(estimate.perServingLow)}–
              {formatRM(estimate.perServingHigh)} per serving
            </p>

            <div className="my-6 h-px bg-cream/15" />

            <div className="space-y-3">
              {estimate.lines.slice(0, 4).map((line) => (
                <div key={line.id}>
                  <div className="flex items-baseline justify-between text-xs text-cream/70">
                    <span>{line.label}</span>
                    <span>{formatRM(line.cost, 0)}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-cream/10">
                    <div
                      className="h-full rounded-full bg-amber"
                      style={{
                        width: `${Math.max(6, (line.cost / maxCost) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <p className="mt-6 text-sm text-cream/50">
            {estimateError || "Add ingredients to see a cost breakdown."}
          </p>
        )}

        <div className="mt-auto space-y-3 pt-6">
          {estimate?.topDriver && (
            <p className="flex items-start gap-2 rounded-xl bg-cream/10 px-3 py-2.5 text-xs text-cream/80">
              <TrendingDown size={14} className="mt-0.5 shrink-0 text-amber" />
              <span>
                <strong className="font-semibold text-cream">
                  {estimate.topDriver}
                </strong>{" "}
                is the biggest cost driver. Buying it in bulk or accepting a
                rescue donation moves the estimate most.
              </span>
            </p>
          )}
          {estimateError && estimate && (
            <p className="rounded-xl bg-clay/30 px-3 py-2 text-[11px] text-cream">
              {estimateError}
            </p>
          )}
          <p className="text-[10px] leading-relaxed text-cream/40">
            Approximate range, including an 8% preparation loss allowance.
            Benchmarked against Bandar Sunway grocers, bakeries and wet market
            prices by the BlessNoms cost service. Not a quotation.
          </p>
        </div>
      </div>
    </div>
  );
}
