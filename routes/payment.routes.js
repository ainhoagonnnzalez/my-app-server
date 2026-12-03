const router = require("express").Router();
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

const Build = require("../models/Build.model");
const Payment = require("../models/Payment.model");
const { verifyToken } = require("../middlewares/auth.middlewares");

const transporter = require("../config/nodemailer.config");
const { budgetEmail } = require("../utils/budgetEmail.utils");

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

  // 1. Buscamos el pago, con el usuario y la build (y dentro de ella, el coche y las piezas)
  const payment = await Payment.findOne({ clientSecret, paymentIntentId })
    .populate("buyer", "username email")
    .populate({ path: "build", populate: ["car", "parts"] });

  if (!payment) {
    res.status(404).json({ message: "Payment not found" });
    return;
  }

  // 2. Si ya estaba pagado (por ejemplo, al recargar la página), no repetimos nada
  if (payment.status === "succeeded") {
    res.status(200).json({ message: "Payment already updated" });
    return;
  }

  // 3. Lo marcamos como pagado
  payment.status = "succeeded";
  await payment.save();

  // 4. Enviamos el presupuesto. Si el email falla, el pago sigue siendo válido
  try {
    await transporter.sendMail({
      from: `"Patina" <${process.env.EMAIL_USER}>`,
      to: payment.buyer.email,
      subject: `Tu presupuesto Patina · ${payment.build.name}`,
      html: budgetEmail(payment.build, payment.buyer, payment.price),
    });
  } catch (error) {
    console.log("Error enviando el email:", error);
  }

  res.status(200).json({ message: "Payment updated" });
});
module.exports = router;