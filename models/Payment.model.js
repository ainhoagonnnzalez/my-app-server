const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    price: Number, // en céntimos: 5000 = 50 €
    paymentIntentId: String,
    clientSecret: String,
    status: {
      type: String,
      enum: ["incomplete", "succeeded"],
      default: "incomplete",
    },
    build: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Build",
    },
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

const Payment = mongoose.model("Payment", paymentSchema);

module.exports = Payment;