const mongoose = require("mongoose");
const validator = require("validator");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt")

const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: true
    },
    lastName: {
        type: String,
    },
    gender: {
        type: String,
        required: true,
        validate(value) {
            if (!["male", "female", "other"].includes(value.toLowerCase())) {
                throw new Error("Gender data is not valid");
            }
        }
    },
    emailId: {
        type: String,
        required: true,
        lowercase: true,
        unique: true,
        validate: [validator.isEmail, "Invalid email format"]
    },
    password: {
        type: String,
        required: true,
        validate(value) {
            if (!validator.isStrongPassword(value)) {
                throw new Error("Password must be at least 8 characters long.");
            }
        }
    },
    about: {
        type: String,
        validate(value) {
            if (value && value.length > 300) {
                throw new Error("About must not be more than 300 characters");
            }
        }
    },

    photoUrl: {
        type: String,
        default: "https://via.placeholder.com/150"
    }
}, {
    timestamps: true
})
userSchema.methods.getJWT = async function () {
    const user = this;
    const token = await jwt.sign({ _id: user.id }, "Stark@0384$Man", { expiresIn: "1d" });
    return token;
}

userSchema.methods.validatePassword = async function (passwordInputByUser) {
    const user = this;
    const passwordHash = user.password;
    const isPasswordValid = await bcrypt.compare(passwordInputByUser, passwordHash);
    return isPasswordValid;
}
const UserModel = mongoose.model("User", userSchema);
module.exports = UserModel;