const express = require("express");
const authRouter = express.Router();
const User = require("../models/user");
const { validateSignUpData } = require("../utils/validation");

const bcrypt = require("bcrypt");

authRouter.post("/signup", async (req, res) => {
    try {
        validateSignUpData(req);
        const { firstName, lastName, gender, emailId, password, about, photoUrl } = req.body;

        const passwordHash = await bcrypt.hash(password, 10);
        const user = new User({
            firstName, lastName, gender, emailId: emailId.toLowerCase().trim(), password: passwordHash, about, photoUrl
        });

        const savedUser = await user.save();
        const token = await savedUser.getJWT();
        res.cookie("token", token, { expires: new Date(Date.now() + 8 * 3600000) });
        res.status(200).json({
            message: "User added successfully!",
            data: savedUser
        });
    } catch (err) {
        res.status(400).send("Error :" + err.message);
    }
});

authRouter.post("/login", async (req, res) => {
    try {
        const { emailId, password } = req.body;
        if (!emailId || !password) {
            return res.status(400).json({ message: "Email and password required" });
        }
        const user = await User.findOne({ emailId: emailId });
        if (!user) {
            return res.status(401).send("Invalid credentials");
        }
        const isPasswordValid = await user.validatePassword(password);
        if (isPasswordValid) {
            const token = await user.getJWT();
            res.cookie("token", token, { expires: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000) });
            //res.send("Login Successful.");
            res.status(200).json({
                message: "Login successful",
                user: {
                    _id: user._id,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    gender: user.gender,
                    emailId: user.emailId,
                    photoUrl: user.photoUrl,
                    about: user.about
                }
            });
        } else {
            return res.status(401).send("Invalid credentials");
        }
    } catch (err) {
        //res.status(500).send("Something went wrong");
        res.send(err.message)
    }
})

authRouter.post("/logout", async (req, res) => {
    res.cookie("token", null, {
        expires: new Date(Date.now())
    });
    res.send("Logout Successfully!");
})


module.exports = authRouter;