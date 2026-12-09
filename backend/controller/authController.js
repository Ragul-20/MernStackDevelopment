const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Strip sensitive fields from a Mongoose user document.
 * @param {object} user
 */
const sanitizeUser = (user) => ({
    id: user._id,
    _id: user._id,
    name: user.name,
    email: user.email,
    age: user.age,
    role: user.role,
    profilePhotoKey: user.profilePhotoKey
});

/**
 * Register a new standard user account.
 */
const registerUser = async (req, res, next) => {
    try {
        const { name, email, password, age } = req.body || {};

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            age === undefined ||
            age === null ||
            age === ""
        ) {
            return res.status(400).json({
                success: false,
                message: "Name, email, password, and age are required"
            });
        }

        const trimmedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();
        const parsedAge = Number(age);

        if (trimmedName.length < 3) {
            return res.status(400).json({
                success: false,
                message: "Name must contain at least 3 characters"
            });
        }

        if (!EMAIL_REGEX.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            });
        }

        if (!Number.isFinite(parsedAge) || parsedAge < 18 || parsedAge > 120) {
            return res.status(400).json({
                success: false,
                message: "Age must be between 18 and 120"
            });
        }

        const existingUser = await User.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "User already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const createdUser = await User.create({
            name: trimmedName,
            email: normalizedEmail,
            password: hashedPassword,
            age: parsedAge,
            role: "user"
        });

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: sanitizeUser(createdUser)
        });
    } catch (error) {
        return next(error);
    }
};

/**
 * Authenticate an existing user and issue a signed JWT.
 */
const loginUser = async (req, res, next) => {
    try {
        const { email, password } = req.body || {};

        if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                success: false,
                message: "Server authentication configuration error"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const user = await User.findOne({ email: normalizedEmail }).select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                id: user._id.toString(),
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES || "1d"
            }
        );

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: sanitizeUser(user)
        });
    } catch (error) {
        return next(error);
    }
};

/**
 * Stateless JWT logout acknowledgement.
 */
const logoutUser = (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Logged out successfully"
    });
};

/**
 * Return the currently authenticated user's profile.
 */
const getCurrentUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: sanitizeUser(user)
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = { registerUser, loginUser, logoutUser, getCurrentUser };
