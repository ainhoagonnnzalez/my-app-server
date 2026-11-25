const router = require("express").Router();

// Ruta de auth.routes.js
const authRouter = require("./auth.routes")
router.use("/auth", authRouter)


module.exports = router;
