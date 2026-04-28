const validator = require("validator");

const validateSignUpData = (req) => {
    const { firstName, lastName, gender, emailId, password, about, photoUrl } = req.body;

    if (!firstName || !lastName) {
        throw new Error("Name is required");
    }
    if (firstName.length < 3 || firstName.length > 30) {
        throw new Error("First name should be between 3 to 30 characters.");
    }
    if (!validator.isEmail(emailId)) {
        throw new Error("Email is not valid");
    }
    if (!gender || !["male", "female", "other"].includes(gender.toLowerCase())) {
        throw new Error("Gender is required and must be male, female, or other");
    }
    if (!password || !validator.isStrongPassword(password)) {
        throw new Error("Password must be at least 8 characters with uppercase, lowercase, numbers, and symbols");
    }
    if (about && about.length > 300) {
        throw new Error("About must not exceed 300 characters");
    }
    if (photoUrl && !validator.isURL(photoUrl)) {
        throw new Error("Invalid photo URL");
    }
}

const validateEditProfileData = (req) => {
    const allowedEditFields = ["firstName", "lastName", "gender", "about", "photoUrl"];
    const isEditAllowed = Object.keys(req.body).every((field) => allowedEditFields.includes(field));

    return isEditAllowed;
}

const validateChangePassword = (req) => {
    const allowedEditFields = ["oldPassword", "newPassword"];
    const isEditAllowed = Object.keys(req.body).every((field) => allowedEditFields.includes(field));

    return isEditAllowed;
}

module.exports = { validateSignUpData, validateEditProfileData, validateChangePassword };