import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import type { Listing, ListingDraft } from "../types";
import { CATEGORIES, STORES } from "../data/seed";

const IMAGE_CHOICES = [
  "/images/sourdough-loaves.jpg",
  "/images/butter-croissants.jpg",
  "/images/produce-shelves.jpg",
  "/images/fresh-milk.jpg",
  "/images/celebration-cupcakes.jpg",
  "/images/bananas.jpg",
  "/images/grilled-sandwich.jpg",
  "/images/eggs.jpg",
  "/images/vegetarian-rice-bowl.jpg",
  "/images/fried-rice.jpg",
];

const emptyDraft = (storeId: string): ListingDraft => ({
  title: "",
  description: "",
  category: "bakery",
  storeId,
  portions: 20,
  unit: "portions",
  weightKg: 5,
  retailValue: 150,
  price: 0,
  pickupStart: "18:00",
  pickupEnd: "20:00",
  tags: ["Halal"],
  allergens: [],
  image: IMAGE_CHOICES[0],
});

interface Props {
  listing?: Listing;
  defaultStoreId: string;
  onSubmit: (draft: ListingDraft) => Promise<{ ok: boolean; error?: string }>;
  onDone: () => void;
}

export function ListingForm({ listing, defaultStoreId, onSubmit, onDone }: Props) {
  const [draft, setDraft] = useState<ListingDraft>(() =>
    listing
      ? {
          title: listing.title,
          description: listing.description,
          category: listing.category,
          storeId: listing.storeId,
          portions: listing.portions,
          unit: listing.unit,
          weightKg: listing.weightKg,
          retailValue: listing.retailValue,
          price: listing.price,
          pickupStart: listing.pickupStart,
          pickupEnd: listing.pickupEnd,
          tags: listing.tags,
          allergens: listing.allergens,
          image: listing.image,
        }
      : emptyDraft(defaultStoreId),
  );
  const [free, setFree] = useState(listing ? listing.price === 0 : true);
  const [tags, setTags] = useState(draft.tags.join(", "));
  const [allergens, setAllergens] = useState(draft.allergens.join(", "));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof ListingDraft>(key: K, value: ListingDraft[K]) =>
    setDraft((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async () => {
    setError("");
    if (!draft.title.trim()) return setError("Give the listing a title.");
    if (!(draft.portions > 0)) return setError("Quantity must be more than zero.");
    if (!draft.pickupStart || !draft.pickupEnd) {
      return setError("Set both a pickup start and a pickup end time.");
    }
    setSaving(true);
    const result = await onSubmit({
      ...draft,
      price: free ? 0 : Math.max(0.5, draft.price),
      tags: tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      allergens: allergens
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    });
    setSaving(false);
    if (!result.ok) {
      setError(result.error ?? "Something went wrong.");
      return;
    }
    onDone();
  };

  return (
    <div className="space-y-4">
      <p className="text-[11px] text-muted">
        Fields marked <span className="font-semibold text-clay">*</span> are required.
      </p>
      <div>
        <label className="label label-required" htmlFor="listing-title">
          Listing title
        </label>
        <input
          id="listing-title"
          className="field"
          value={draft.title}
          onChange={(event) => set("title", event.target.value)}
          placeholder="e.g. Sourdough loaves, day-end bake"
        />
      </div>

      <div>
        <label className="label" htmlFor="listing-description">
          Description for recipients
        </label>
        <textarea
          id="listing-description"
          className="field min-h-[96px] resize-y"
          value={draft.description}
          onChange={(event) => set("description", event.target.value)}
          placeholder="What's included, how it's packed, and anything the collecting team should bring."
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label label-required" htmlFor="listing-category">
            Category
          </label>
          <select
            id="listing-category"
            className="field"
            value={draft.category}
            onChange={(event) =>
              set("category", event.target.value as ListingDraft["category"])
            }
          >
            {CATEGORIES.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label label-required" htmlFor="listing-store">
            Pickup store
          </label>
          <select
            id="listing-store"
            className="field"
            value={draft.storeId}
            onChange={(event) => set("storeId", event.target.value)}
          >
            {STORES.map((store) => (
              <option key={store.id} value={store.id}>
                {store.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label label-required" htmlFor="listing-portions">
            Quantity
          </label>
          <input
            id="listing-portions"
            type="number"
            min={1}
            className="field"
            value={draft.portions}
            onChange={(event) =>
              set("portions", Math.max(0, Number(event.target.value)))
            }
          />
        </div>
        <div>
          <label className="label label-required" htmlFor="listing-unit">
            Unit
          </label>
          <input
            id="listing-unit"
            className="field"
            value={draft.unit}
            onChange={(event) => set("unit", event.target.value)}
            placeholder="portions"
          />
        </div>
        <div>
          <label className="label" htmlFor="listing-weight">
            Total weight (kg)
          </label>
          <input
            id="listing-weight"
            type="number"
            min={0}
            step={0.1}
            className="field"
            value={draft.weightKg}
            onChange={(event) =>
              set("weightKg", Math.max(0, Number(event.target.value)))
            }
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label label-required" htmlFor="listing-start">
            Pickup from
          </label>
          <input
            id="listing-start"
            type="time"
            className="field"
            value={draft.pickupStart}
            onChange={(event) => set("pickupStart", event.target.value)}
          />
        </div>
        <div>
          <label className="label label-required" htmlFor="listing-end">
            Pickup until
          </label>
          <input
            id="listing-end"
            type="time"
            className="field"
            value={draft.pickupEnd}
            onChange={(event) => set("pickupEnd", event.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="listing-value">
            Retail value (RM)
          </label>
          <input
            id="listing-value"
            type="number"
            min={0}
            className="field"
            value={draft.retailValue}
            onChange={(event) =>
              set("retailValue", Math.max(0, Number(event.target.value)))
            }
          />
        </div>
        <div>
          <span className="label">Pricing</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setFree(true)}
              className={`flex-1 rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                free
                  ? "border-forest bg-forest text-cream"
                  : "border-line bg-white text-forest/70"
              }`}
            >
              Free to claim
            </button>
            <button
              type="button"
              onClick={() => setFree(false)}
              className={`flex-1 rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                !free
                  ? "border-forest bg-forest text-cream"
                  : "border-line bg-white text-forest/70"
              }`}
            >
              Subsidised
            </button>
          </div>
        </div>
      </div>

      {!free && (
        <div>
          <label className="label" htmlFor="listing-price">
            Cost per unit (RM)
          </label>
          <input
            id="listing-price"
            type="number"
            min={0.5}
            step={0.5}
            className="field max-w-[12rem]"
            value={draft.price}
            onChange={(event) => set("price", Number(event.target.value))}
          />
          <p className="mt-1.5 text-xs text-muted">
            Keep this to packing or transport cost only.
          </p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="listing-tags">
            Tags (comma separated)
          </label>
          <input
            id="listing-tags"
            className="field"
            value={tags}
            onChange={(event) => setTags(event.target.value)}
            placeholder="Halal, Baked today"
          />
        </div>
        <div>
          <label className="label" htmlFor="listing-allergens">
            Allergens
          </label>
          <input
            id="listing-allergens"
            className="field"
            value={allergens}
            onChange={(event) => setAllergens(event.target.value)}
            placeholder="Gluten, Dairy"
          />
        </div>
      </div>

      <div>
        <span className="label">Listing photo</span>
        <div className="grid grid-cols-5 gap-2">
          {IMAGE_CHOICES.map((image) => (
            <button
              key={image}
              type="button"
              onClick={() => set("image", image)}
              className={`relative aspect-square overflow-hidden rounded-xl border-2 transition ${
                draft.image === image
                  ? "border-forest"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <img
                src={image}
                alt=""
                className="h-full w-full object-cover"
                loading="lazy"
              />
              {draft.image === image && (
                <span className="absolute right-1 top-1 rounded-full bg-forest p-0.5 text-cream">
                  <Check size={10} />
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="rounded-xl bg-clay/10 px-3 py-2 text-sm text-clay">
          {error}
        </p>
      )}

      <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
        <button type="button" onClick={onDone} className="btn-ghost">
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={saving}
          className="btn-primary"
        >
          {saving && <Loader2 size={14} className="animate-spin" />}
          {listing ? "Save changes" : "Publish listing"}
        </button>
      </div>
    </div>
  );
}