const router = require("express").Router();
const User = require("../models/User.model");
const { verifyToken } = require("../middlewares/auth.middlewares");

// GET "/api/users/me" → los datos del usuario logueado
router.get("/me", verifyToken, async (req, res) => {
  const user = await User.findById(req.payload._id).select("-password");
  res.status(200).json(user);
});

// PUT "/api/users/me" → cambiar la foto de perfil
router.put("/me", verifyToken, async (req, res) => {
  if (!req.body) {
    res.status(400).json({ message: "Body not received" });
    return;
  }

  const { avatar } = req.body;

  const updatedUser = await User.findByIdAndUpdate(
    req.payload._id,
    { avatar },
    { new: true }
  ).select("-password");

  res.status(200).json(updatedUser);
});

module.exports = router;
