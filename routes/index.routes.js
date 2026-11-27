const router = require("express").Router();

// Ruta de auth.routes.js
const authRouter = require("./auth.routes")
router.use("/auth", authRouter)


const carRouter = require("./car.routes");
router.use ("/cars", carRouter)

const buildRouter = require("./build.routes");
router.use("/builds", buildRouter);

module.exports = router;
