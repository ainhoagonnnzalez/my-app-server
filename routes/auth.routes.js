const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const router = require("express").Router();

const { verifyToken } = require("../middlewares/auth.middlewares");

const User = require("../models/User.model");

//*routes
// POST --> "/api/auth/signup"
router.post("/signup", async (req, res) => {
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

// POST --> api/auth/login

router.post("/login", async (req, res)=>{
    if(!req.body){
        res.status(400).json({message: "Body not received"})
        return
    }

    const {email, password} = req.body

    if(!email || !password){
        res.status(400).json({message: "Email and password are required"})
        return
    }
    
    const foundUser = await User.findOne({email})

    if(!foundUser){
        res.status(400).json({message: "Wrong email"})
        return
    }
    
    const isPasswordCorrect = await bcrypt.compare(password, foundUser.password)

    if(!isPasswordCorrect){
        res.status(400).json({message: "Wrong password"})
        return
    }

    const payload = {
        _id: foundUser._id, 
        username: foundUser.username, 
        email: foundUser.email, 
        role: foundUser.role
    }

    const authToken = jwt.sign(payload, process.env.TOKEN_SECRET, {
        expiresIn: "7d"
    })

    res.status(200).json({authToken, payload})

})

// GET --> /api/auth/verify

router.get("/verify", verifyToken, (req, res)=>{
    res.status(200).json(req.payload)
})

module.exports = router;
