const { Schema, model } = require("mongoose");

const partSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required."],
      trim: true
    },
    // Nombre en inglés (opcional): si no existe, el frontend enseña "name"
    nameEn: {
      type: String,
      trim: true
    },
    category: {
      type: String,
      required: [true, "Category is required."],
      enum: ["paint", "finish", "wheels", "wheelColor", "engine", "brakes", "suspension", "exhaust", "detail"]
    },
    price: {
      type: Number,
      required: [true, "Price is required."],
      min: 0
    },
    originalityImpact: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    statsDelta: {
      power: { type: Number, default: 0 },
      acceleration: { type: Number, default: 0 },
      topSpeed: { type: Number, default: 0 },
      weight: { type: Number, default: 0 }
    },
    svgValue: {
      type: String,
      required: [true, "SVG value is required."]
    },
    maxPower: {
      type: Number,
      min: 0
    },
    requires: [{ type: Schema.Types.ObjectId, ref: "Part" }],
    incompatibleWith: [{ type: Schema.Types.ObjectId, ref: "Part" }],
    compatibleCars: [{ type: Schema.Types.ObjectId, ref: "Car" }], 
    image: { type: String }, 
    colorKey: { type: String }
  },
  {
    timestamps: true
  }
);

const Part = model("Part", partSchema);

module.exports = Part;