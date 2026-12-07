const User = require("../models/user");

const getusers = async (req, res) => {
    try {
        const users = await User.find().select("-password");

        return res.status(200).json({
            success: true,
            message: "Data Fetched",
            data: users
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getuserdata = async (req, res) => {
    try {
        const userdata = await User.findById(req.user.id).select("-password");

        if (!userdata) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "User Data Fetched",
            data: userdata
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const updateuserprofile = async (req, res) => {
    try {
        const { name, email, age } = req.body;
        const update = {};

        // Only allow these fields to be updated
        if (name !== undefined) update.name = name;
        if (email !== undefined) update.email = email;
        if (age !== undefined) update.age = age;

        if (Object.keys(update).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update"
            });
        }

        const updateduser = await User.findByIdAndUpdate(
            req.user.id,
            update,
            {
                returnDocument: "after",
                runValidators: true
            }
        ).select("-password");

        if (!updateduser) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "User profile updated successfully",
            data: updateduser
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getusers,
    getuserdata,
    updateuserprofile
};