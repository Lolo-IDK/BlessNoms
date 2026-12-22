const mongoose = require("mongoose");

const reservationSchema = new mongoose.Schema(
  {
    listing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Listing",
      required: true,
      index: true,
    },
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    portions: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: ["pending", "confirmed", "collected", "cancelled"],
      default: "pending",
      index: true,
    },
    code: { type: String, required: true, unique: true },
    note: { type: String, default: "", trim: true, maxlength: 500 },
  },
  { timestamps: true },
);

reservationSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Reservation", reservationSchema);
