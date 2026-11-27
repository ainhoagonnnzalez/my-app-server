const router = require("express").Router();

// Ruta de auth.routes.js
const authRouter = require("./auth.routes")
router.use("/auth", authRouter)


const carRouter = require("./car.routes");
router.use ("/cars", carRouter)

module.exports = router;
