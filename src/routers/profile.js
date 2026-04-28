const express = require("express");
const profileRouter = express.Router();
const { userAuth } = require("../middlewares/auth");
const { validateEditProfileData, validateChangePassword } = require("../utils/validation");
const bcrypt = require("bcrypt");

profileRouter.get("/profile/view", userAuth, async (req, res) => {
  try {
    const user = req.user;
    //res.send(user);   // to send all data of user
    res.status(200).json({
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        gender: user.gender,
        emailId: user.emailId,
        about: user.about,
        photoUrl: user.photoUrl
      }
    });
  } catch (err) {
    res.status(400).send(err.message);
  }
})

profileRouter.patch("/profile/edit", userAuth, async (req, res) => {
  try {
    if (!validateEditProfileData(req)) {
      throw new Error("Invalid edit request")
    }
    const loggedInUser = req.user;
    Object.keys(req.body).forEach((key) => loggedInUser[key] = req.body[key]);
    await loggedInUser.save();
    res.json({
      message: `${loggedInUser.firstName} your profile updated successfully.`,
      data: {
        user: {
          _id: loggedInUser._id,
          firstName: loggedInUser.firstName,
          lastName: loggedInUser.lastName,
          gender: loggedInUser.gender,
          about: loggedInUser.about,
          photoUrl: loggedInUser.photoUrl
        }
      },
    });
  } catch (err) {
    res.status(400).send("Error: " + err.message);
  }
})

profileRouter.patch("/profile/password", userAuth, async (req, res) => {
  try {
    if (!validateChangePassword(req)) {
      throw new Error("Invalid edit request")
    }
    const loggedInUser = req.user;
    const { oldPassword, newPassword } = req.body;
    const isPasswordValid = await bcrypt.compare(oldPassword, loggedInUser.password);

    if (!isPasswordValid) {
      throw new Error("Old password is incorrect");
    }
    const newPasswordHash = await bcrypt.hash(newPassword, 10);
    loggedInUser.password = newPasswordHash;

    await loggedInUser.save();
    res.status(200).send("Password Updated sucessfully.")

  } catch (err) {
    res.status(400).send("Error: " + err.message);
  }
})

module.exports = profileRouter;