const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const router = require("express").Router();

const { verifyToken } = require("../middlewares/auth.middlewares");

const User = require("../models/User.model");

//*routes
// POST --> "/api/auth/signup"
router.post("/signup", async (req, res, next) => {
  const { username, email, password } = req.body; // destructuring

  if (!username || !email || !password) {
    res
      .status(400)
      .json({ message: "username, email and password are required" });
    return; //corta la ruta, sin return el codigo seguiria bajando aunque no tuviera los datos buenos
  }
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)\S{6,20}$/; //patron para comprobar la forma de un texto (REGEX)

  if (!passwordRegex.test(password)) {
    res
      .status(400)
      .json({
        message:
          "Password not strong enough. Needs at least 8 characters, one uppercase, one lowercase and one number",
      });
    return;
  }

  const emailRegex = /^\S+@\S+\.\S+$/;

  if (!emailRegex.test(email)) {
    res.status(400).json({ message: "Please provide a valid email address" });
    return;
  }

  const foundUser = await User.findOne({ $or: [{ email }, { username }] });
  if (foundUser) {
    res.status(400).json({ message: "User or username already used" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const newUser = {
    username: username,
    email: email,
    password: passwordHash,
  };

  await User.create(newUser);

  res.status(201).json({ message: "User created" });
});

module.exports = router;
