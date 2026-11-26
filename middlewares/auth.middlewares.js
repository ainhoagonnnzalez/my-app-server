const jwt = require("jsonwebtoken");

function verifyToken(req, res, next) {
  try {
    const authToken = req.headers.authorization.split(" ")[1]; // mirar exactamente en el lugar que esta authorization
    const payload = jwt.verify(authToken, process.env.TOKEN_SECRET) //comprobamos que es el mismo token
    req.payload = payload
    next()
  } catch (error) {
    res.status(401).json({message: "Token not valid or doesn't exist"})
    console.log(error);
  }
}

function isAdmin(req, res, next){
    if(req.payload.role === "admin"){
        next()
    }
    else{
        res.status(403).json({message: "Only admin can do this"})
    }
}
module.exports = {
    verifyToken, 
    isAdmin
}

