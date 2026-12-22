const mongoose = require("mongoose");

const listingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    category: {
      type: String,
      enum: ["bakery", "produce", "prepared", "dairy", "pantry", "beverages"],
      required: true,
      index: true,
    },
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    storeSlug: { type: String, required: true, index: true },
    portions: { type: Number, required: true, min: 0 },
    unit: { type: String, required: true, trim: true },
    weightKg: { type: Number, default: 0, min: 0 },
    retailValue: { type: Number, default: 0, min: 0 },
    price: { type: Number, default: 0, min: 0 },
    pickupStart: { type: String, required: true },
    pickupEnd: { type: String, required: true },
    dayLabel: { type: String, default: "Today" },
    listedAgo: { type: String, default: "just now" },
    tags: { type: [String], default: [] },
    allergens: { type: [String], default: [] },
    image: { type: String, default: "/images/sourdough-loaves.jpg" },
    status: {
      type: String,
      enum: ["available", "reserved", "closed"],
      default: "available",
      index: true,
    },
  },
  { timestamps: true },
);

listingSchema.index({ status: 1, category: 1, createdAt: -1 });

module.exports = mongoose.model("Listing", listingSchema);
