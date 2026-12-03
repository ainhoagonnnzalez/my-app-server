const { model, Schema } = require("mongoose");

const carSchema = new Schema(
  {
    brand: {
      type: String,
      required: [true, "Brand is required."],
      trim: true,
    },
    model: {
      type: String,
      required: [true, "Model is required."],
      trim: true,
    },
    year: {
      type: Number,
      required: [true, "Year is required."],
      min: 1900,
      max: 1999,
    },
    basePrice: {
      type: Number,
      required: [true, "Base price is required."],
      min: 0,
    },
    baseStats: {
      power: { type: Number, required: true, min: 0 },
      acceleration: { type: Number, required: true, min: 0 },
      topSpeed: { type: Number, required: true, min: 0 },
      weight: { type: Number, required: true, min: 0 },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    slug: { type: String, required: true, unique: true, trim: true },
    wheelPositions: {
      front: { x: Number, y: Number, width: Number },
      rear: { x: Number, y: Number, width: Number },
    },
    defaultPaint: { type: Schema.Types.ObjectId, ref: "Part" },
  },
  {
    timestamps: true,
  },
);
const Car = model("Car", carSchema);
module.exports = Car;
