
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const mongoose = require("mongoose");

const connectDB = require("./config/db");
const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const errormiddleware = require("./middleware/errorhandlingmiddleware");
const apiLimiter = require("./middleware/ratelimitmiddleware");

const app = express();

app.set("trust proxy", 1);

const allowedOrigins = new Set([
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://mern-stack-development-chi.vercel.app",
    "https://mern-stack-development-knzge3xgc-raguls-projects-ee1ba161.vercel.app/",
    ...(process.env.CORS_ORIGINS || "")
        .split(",")
        .map(origin => origin.trim().replace(/\/+$/, ""))
        .filter(Boolean),
    ...(process.env.CLIENT_URL
        ? [process.env.CLIENT_URL.trim().replace(/\/+$/, "")]
        : [])
]);

app.use(helmet());

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.has(origin.replace(/\/+$/, ""))) {
            return callback(null, true);
        }

        return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
}));

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// Public root endpoint - does not require MongoDB.
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "MERN API server is running"
    });
});

// Health endpoint
app.get("/health", (req, res) => {
    const connected = mongoose.connection.readyState === 1;

    res.status(connected ? 200 : 503).json({
        success: connected,
        database: connected ? "connected" : "disconnected"
    });
});

// Connect to MongoDB before processing API requests.
app.use("/api", async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        next(error);
    }
});

app.use("/api", apiLimiter);
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

app.use(errormiddleware);

// Local development only.
if (require.main === module) {
    const PORT = process.env.PORT || 5001;

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

// Export Express application for Vercel.
module.exports = app;
