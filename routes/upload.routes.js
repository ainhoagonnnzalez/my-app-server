const router = require("express").Router();
const uploader = require("../config/cloudinary.config");
const { verifyToken } = require("../middlewares/auth.middlewares");

// POST "/api/upload" → sube una imagen y devuelve su URL
router.post("/", verifyToken, uploader.single("image"), (req, res) => {
  if (!req.file) {
    res.status(400).json({ message: "No image received" });
    return;
  }

  res.status(200).json({ imageUrl: req.file.path });
});

module.exports = router;