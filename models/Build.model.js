const { Schema, model } = require("mongoose");

const buildSchema = new Schema(
  {
    // Lo que envía la usuaria
    name: {
      type: String,
      required: [true, "Build name is required."],
      trim: true,
      minlength: [3, "Build name must have at least 3 characters."],
      maxlength: [40, "Build name can have up to 40 characters."]
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    car: {
      type: Schema.Types.ObjectId,
      ref: "Car",
      required: [true, "Base car is required."]
    },
    parts: [{ type: Schema.Types.ObjectId, ref: "Part" }],
    isPublic: {
      type: Boolean,
      default: true
    },

    // Lo que calcula el backend al guardar
    stats: {
      power: { type: Number, min: 0 },
      acceleration: { type: Number, min: 0 },
      topSpeed: { type: Number, min: 0 },
      weight: { type: Number, min: 0 }
    },
    totalPrice: {
      type: Number,
      min: 0
    },
    originality: {
      type: Number,
      min: 0,
      max: 100
    },
    estimatedValue: {
      type: Number,
      min: 0
    },
    type: {
      type: String,
      enum: ["purist", "restomod"]
    }
  },
  {
    timestamps: true
  }
);

const Build = model("Build", buildSchema);

module.exports = Build;