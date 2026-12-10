require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const mongoose = require("mongoose");

const connectDB = require("./config/db");

// Routes
const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const projectRoutes = require("./routes/projectRoutes");
const calendarRoutes = require("./routes/calendarRoutes");
const clientRoutes = require("./routes/clientRoutes");
const teamRoutes = require("./routes/teamRoutes");
const settingsRoutes = require("./routes/settingsRoutes");

// Middleware
const errormiddleware = require("./middleware/errorhandlingmiddleware");
const apiLimiter = require("./middleware/ratelimitmiddleware");

const app = express();

app.set("trust proxy", 1);

// Allowed frontend origins
const allowedOrigins = new Set([
    "http://localhost:5173",
    "http://127.0.0.1:5173",

    // Previous frontend deployment
    "https://mern-stack-development-chi.vercel.app",

    // Current frontend deployment
    "https://mern-stack-development-knzge3xgc-raguls-projects-ee1ba161.vercel.app",

    // Additional origins from environment variables
    ...(process.env.CORS_ORIGINS || "")
        .split(",")
        .map(origin => origin.trim().replace(/\/+$/, ""))
        .filter(Boolean),

    ...(process.env.CLIENT_URL
        ? [process.env.CLIENT_URL.trim().replace(/\/+$/, "")]
        : [])
]);

// Security middleware
app.use(helmet());

// CORS middleware
app.use(cors({
    origin: (origin, callback) => {
        const normalizedOrigin = origin
            ? origin.replace(/\/+$/, "")
            : "";

        if (!origin || allowedOrigins.has(normalizedOrigin)) {
            return callback(null, true);
        }

        return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// Public root endpoint
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "MERN API server is running"
    });
});

// Health check
app.get("/health", (req, res) => {
    const connected = mongoose.connection.readyState === 1;

    res.status(connected ? 200 : 503).json({
        success: connected,
        database: connected ? "connected" : "disconnected"
    });
});

// Connect to MongoDB before handling API requests
app.use("/api", async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        next(error);
    }
});

// API rate limiter
app.use("/api", apiLimiter);

// User routes
app.use("/api/users", userRoutes);

// Authentication routes
app.use("/api/auth", authRoutes);

// Project routes
app.use("/api/projects", projectRoutes);

// Calendar routes
app.use("/api/calendar", calendarRoutes);

// Clients routes
app.use("/api/clients", clientRoutes);

// Team routes
app.use("/api/team", teamRoutes);

// Settings routes
app.use("/api/settings", settingsRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Global error handler
app.use(errormiddleware);

if (require.main === module) {
    const PORT = process.env.PORT || 5001;

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

module.exports = app;
