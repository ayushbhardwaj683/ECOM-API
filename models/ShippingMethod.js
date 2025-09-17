const mongoose = require("mongoose")

const shippingMethodSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Shipping method name is required"],
      trim: true,
      maxlength: [50, "Name cannot exceed 50 characters"],
    },
    description: {
      type: String,
      maxlength: [200, "Description cannot exceed 200 characters"],
    },
    price: {
      type: Number,
      required: [true, "Shipping price is required"],
      min: [0, "Price cannot be negative"],
    },
    estimatedDays: {
      min: {
        type: Number,
        required: true,
        min: [0, "Minimum days cannot be negative"],
      },
      max: {
        type: Number,
        required: true,
        min: [0, "Maximum days cannot be negative"],
      },
    },
    freeShippingThreshold: {
      type: Number,
      default: 0,
      min: [0, "Free shipping threshold cannot be negative"],
    },
    regions: [
      {
        type: String,
        trim: true,
      },
    ],
    weightLimit: {
      type: Number,
      min: [0, "Weight limit cannot be negative"],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
)

module.exports = mongoose.model("ShippingMethod", shippingMethodSchema)
