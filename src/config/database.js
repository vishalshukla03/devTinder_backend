const mongoose = require("mongoose");
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.DB_CONNECTION_SECRET);
        console.log("MongoDB connected to devTinder");
    } catch (err) {
        console.error("MongoDB connection error:", err);
    }
}

module.exports = connectDB;