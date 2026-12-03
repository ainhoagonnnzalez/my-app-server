const router = require("express").Router();
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

const Build = require("../models/Build.model");
const Payment = require("../models/Payment.model");
const { verifyToken } = require("../middlewares/auth.middlewares");

// Señal para reservar cita en el taller: 50 € (en céntimos)
const DEPOSIT_PRICE = 5000;

// POST "/api/payment/create-payment-intent"
router.post("/create-payment-intent", verifyToken, async (req, res) => {
  const { buildId } = req.body;

  // La build tiene que existir y ser de quien paga
  const build = await Build.findById(buildId);
  if (!build) {
    res.status(404).json({ message: "Build not found" });
    return;
  }
  if (build.owner.toString() !== req.payload._id) {
    res.status(403).json({ message: "You can only book your own builds" });
    return;
  }

  // 1. Creamos el intento de pago en Stripe (el precio lo decide el servidor)
  const paymentIntent = await stripe.paymentIntents.create({
    amount: DEPOSIT_PRICE,
    currency: "eur",
    description: `Señal cita en taller · ${build.name}`,
    automatic_payment_methods: {
      enabled: true,
    },
  });

  // 2. Lo guardamos en nuestra base de datos como "incomplete"
  await Payment.create({
    price: DEPOSIT_PRICE,
    build: buildId,
    buyer: req.payload._id,
    status: "incomplete",
    paymentIntentId: paymentIntent.id,
    clientSecret: paymentIntent.client_secret,
  });

  // 3. Al frontend solo le mandamos el clientSecret
  res.status(200).json({ clientSecret: paymentIntent.client_secret });
});

// PATCH "/api/payment/update-payment-intent"
router.patch("/update-payment-intent", async (req, res) => {
  const { clientSecret, paymentIntentId } = req.body;

  await Payment.findOneAndUpdate(
    { clientSecret, paymentIntentId },
    { status: "succeeded" }
  );

  res.status(200).json({ message: "Payment updated" });
});

module.exports = router;