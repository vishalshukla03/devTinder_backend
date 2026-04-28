const mongoose = require("mongoose");
const connectDB = async () => {
    try {
        await mongoose.connect('mongodb+srv://AdminVishal:qkiRDDYu0xkvMck9@devtinder.p7rwnc3.mongodb.net/devTinder');
        console.log("MongoDB connected to devTinder");
    } catch (err) {
        console.error("MongoDB connection error:", err);
    }
}

module.exports = connectDB;