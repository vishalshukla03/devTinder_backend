const jwt = require("jsonwebtoken");
const User = require("../models/user");


const userAuth = async (req, res, next) => {

  try {
    const { token } = req.cookies;
    if (!token) {
      return res.status(401).send("Please login.")
    }

    const decodeObj = await jwt.verify(token, "Stark@0384$Man");
    const { _id } = decodeObj;
    const user = await User.findById(_id);
    if (!user) {
      throw new Error("User not found!");
    }
     req.user = user;
    //res.send(user);
    next();
  } catch (err) {
    res.status(400).send("ERROR :" + err.message);
  }
}


module.exports = { userAuth };