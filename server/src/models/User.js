const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["donor", "recipient", "admin"],
      required: true,
      index: true,
    },
    organization: { type: String, required: true, trim: true },
    area: { type: String, required: true, trim: true },
    phone: { type: String, default: "", trim: true },
    verified: { type: Boolean, default: false },
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);
