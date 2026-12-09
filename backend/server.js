const dotenv = require("dotenv");
dotenv.config();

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
const PORT = process.env.PORT || 5001;

// Trust first proxy (Render, Railway, Nginx, etc.) for accurate rate limiting
app.set("trust proxy", 1);

const getAllowedOrigins = () => {
    const origins = new Set();

    if (process.env.NODE_ENV !== "production") {
        origins.add("http://localhost:5173");
        origins.add("http://127.0.0.1:5173");
    }

    const envOrigins = [process.env.CLIENT_URL, process.env.CORS_ORIGINS]
        .filter(Boolean)
        .flatMap((value) => value.split(","))
        .map((origin) => origin.trim().replace(/\/+$/, ""))
        .filter(Boolean);

    envOrigins.forEach((origin) => origins.add(origin));
    return origins;
};

const allowedorigins = [
    "http://localhost:5173","https://mern-stack-development-chi.vercel.app/"
];

const corsOptions = {
    origin: (origin, callback) => {
        if (!origin) {
            return callback(null, true);
        }

        const normalizedOrigin = origin.replace(/\/+$/, "");
        if (allowedOrigins.has(normalizedOrigin)) {
            return callback(null, true);
        }

        return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
};

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.get("/", (req, res) => {
    return res.status(200).json({
        success: true,
        message: "MERN API server is running"
    });
});

app.get("/health", (req, res) => {
    const dbReady = mongoose.connection.readyState === 1;
    return res.status(dbReady ? 200 : 503).json({
        success: dbReady,
        status: dbReady ? "ok" : "degraded",
        database: dbReady ? "connected" : "disconnected",
        timestamp: new Date().toISOString()
    });
});

app.use("/api", apiLimiter);
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);

app.use((req, res) => {
    return res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

app.use(errormiddleware);

let server;

/**
 * Initialize database connection and start HTTP server.
 */
const startServer = async () => {
    try {
        await connectDB();
        server = app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error.message);
        process.exit(1);
    }
};

const shutdown = async (signal) => {
    console.log(`${signal} received. Shutting down gracefully...`);
    if (server) {
        server.close(async () => {
            await mongoose.connection.close();
            process.exit(0);
        });
    } else {
        await mongoose.connection.close();
        process.exit(0);
    }
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("unhandledRejection", (reason) => {
    console.error("Unhandled Promise Rejection:", reason);
});

if (require.main === module) {
    startServer();
}

module.exports = { app, startServer };
