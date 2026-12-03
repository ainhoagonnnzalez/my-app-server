const router = require("express").Router();

// Ruta de auth.routes.js
const authRouter = require("./auth.routes")
router.use("/auth", authRouter)


const carRouter = require("./car.routes");
router.use ("/cars", carRouter)

const buildRouter = require("./build.routes");
router.use("/builds", buildRouter);

const commentRouter = require("./comment.routes");
router.use("/comments", commentRouter);

router.use("/upload", require("./upload.routes"));
router.use("/users", require("./user.routes"));

router.use("/payment", require("./payment.routes"));

module.exports = router;
