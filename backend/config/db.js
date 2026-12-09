const mongoose = require("mongoose");

/**
 * Connect to MongoDB using MONGO_URI from environment variables.
 */
const connectDB = async () => {
    const uri = process.env.MONGO_URI;
    if (!uri) {
        throw new Error("MONGO_URI environment variable is not defined");
    }

    await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 10000
    });
    console.log("MongoDB connected successfully");
};

module.exports = connectDB;
