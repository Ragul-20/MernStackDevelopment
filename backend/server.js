
const express = require("express");
const cors = require("cors");
const app = express();

const connectDB = require("./config/db");
const dotenv = require("dotenv");
dotenv.config();

connectDB();

const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");

const errormiddleware = require("./middleware/errorhandlingmiddleware");
const limiter = require("./middleware/ratelimitmiddleware");

const allowedorigins = [
    "http://localhost:5173"
];

const corsOption = {
    origin: function (origin, callback) {
        if (!origin) {
            return callback(null, true);
        }

        if (allowedorigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    },
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"]
};

app.use(cors(corsOption));
app.use(express.json());

app.use(limiter);

app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);

app.use(errormiddleware);

app.listen(5001, () => {
    console.log("Server is running on port 5001");
    console.log("success");
});
