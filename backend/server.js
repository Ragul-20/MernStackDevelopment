
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");

const errorhandling = require("./middleware/errorhandlingmiddleware");
const ratelimitmiddleware = require("./middleware/ratelimitmiddleware");

const app = express();

const allowedorigin = [
    "http://localhost:5173",
    "https://mern-stack-development-eta.vercel.app"
];

app.use(cors({
    origin: allowedorigin,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

app.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error("Database connection failed:", error);

        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

app.use(ratelimitmiddleware);

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

app.use(errorhandling);

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
