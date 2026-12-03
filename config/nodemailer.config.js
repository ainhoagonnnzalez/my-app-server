const nodemailer = require("nodemailer");

// El "cartero": se conecta a Gmail con nuestra cuenta y nuestra contraseña de aplicación
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

module.exports = transporter;