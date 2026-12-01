const User = require("../models/user");
const bcrypt = require("bcrypt");
const registerUser = async (req, res) => {
    try {
        const { name, email, password, age } = req.body;
        const existinguser = await User.findOne({ email });

        if (existinguser) {
            return res.status(409).json({
                success: false,
                message: "User already exists",
                data: email
            });
        }
        const hashedpassword = await bcrypt.hash(password, 10);
        const data = new User({
            name,
            email,
            password: hashedpassword,
            age
        });

        await data.save();
        res.status(201).json({
            success: true,
            message: "Data stored successfully",
            data: {
                id: data._id,
                name: data.name,
                email: data.email,
                age: data.age
            }
        });
    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email already exists"
            });
        }
        res.status(500).json({
            success: false,
            message: "Registration failed",
            data: error.message
        });
    }
};
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "No user found. Please register first."
            });
        }

        const validpassword = await bcrypt.compare(
            password,
            user.password
        );

        if (!validpassword) {
            return res.status(400).json({
                success: false,
                message: "Incorrect password"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Login successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                age: user.age
            }
        });

    } catch (error) {
        console.log("Login Error:", error);

        return res.status(500).json({
            success: false,
            message: "Login failed due to server error"
        });
    }
};


// GET ALL USERS (ADMIN)
const getUsers = async (req, res) => {
    try {
        const users = await User.find().select("-password");

        return res.status(200).json({
            success: true,
            message: "Data fetched successfully",
            data: users
        });

    } catch (error) {
        console.log("Get Users Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getUsers
};
