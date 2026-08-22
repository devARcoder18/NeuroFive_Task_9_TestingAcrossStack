const mongoose = require("mongoose");

const CATEGORIES = ["Electronics", "Apparel", "Home & Living", "Beauty", "Sports"];
const STATUSES = ["completed", "pending", "refunded"];

const orderSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      required: true,
      enum: CATEGORIES,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: STATUSES,
      default: "completed",
    },
    customerName: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

orderSchema.index({ createdAt: 1 });
orderSchema.index({ category: 1 });

orderSchema.statics.CATEGORIES = CATEGORIES;
orderSchema.statics.STATUSES = STATUSES;

module.exports = mongoose.model("Order", orderSchema);
