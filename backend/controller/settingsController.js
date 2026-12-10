
const bcrypt = require("bcrypt");
const User = require("../models/User");
const UserSettings = require("../models/UserSettings");

// GET profile and preferences
const getSettings = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select(
            "name email age role"
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        let settings = await UserSettings.findOne({
            user: req.user.id
        });

        if (!settings) {
            settings = await UserSettings.create({
                user: req.user.id
            });
        }

        return res.status(200).json({
            success: true,
            data: {
                profile: user,
                preferences: {
                    theme: settings.theme,
                    emailNotifications: settings.emailNotifications,
                    taskReminders: settings.taskReminders,
                    weeklySummary: settings.weeklySummary
                }
            }
        });
    } catch (error) {
        console.error("Get settings error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch settings"
        });
    }
};

// UPDATE profile
const updateProfile = async (req, res) => {
    try {
        const { name, email, age } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            typeof email !== "string" ||
            !email.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Name and email are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid email address"
            });
        }

        const parsedAge = Number(age);

        if (
            age === undefined ||
            age === null ||
            age === "" ||
            !Number.isInteger(parsedAge) ||
            parsedAge < 1 ||
            parsedAge > 120
        ) {
            return res.status(400).json({
                success: false,
                message: "Age must be a whole number between 1 and 120"
            });
        }

        const existingUser = await User.findOne({
            email: normalizedEmail,
            _id: { $ne: req.user.id }
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered"
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            {
                $set: {
                    name: name.trim(),
                    email: normalizedEmail,
                    age: parsedAge
                }
            },
            {
                new: true,
                runValidators: true
            }
        ).select("name email age role");

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: updatedUser
        });
    } catch (error) {
        console.error("Update profile error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to update profile"
        });
    }
};

// CHANGE password
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;

        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "All password fields are required"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "New password must contain at least 8 characters"
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "New password and confirmation do not match"
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                success: false,
                message: "New password must be different from current password"
            });
        }

        // Explicitly select password if the User schema uses select: false.
        const user = await User.findById(req.user.id).select("+password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const passwordMatches = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!passwordMatches) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect"
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password changed successfully"
        });
    } catch (error) {
        console.error("Change password error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to change password"
        });
    }
};

// UPDATE preferences
const updatePreferences = async (req, res) => {
    try {
        const { theme, emailNotifications, taskReminders, weeklySummary } =
            req.body;

        const updates = {};

        if (theme !== undefined) {
            if (!["light", "dark", "system"].includes(theme)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid theme"
                });
            }

            updates.theme = theme;
        }

        for (const field of [
            "emailNotifications",
            "taskReminders",
            "weeklySummary"
        ]) {
            if (req.body[field] !== undefined) {
                if (typeof req.body[field] !== "boolean") {
                    return res.status(400).json({
                        success: false,
                        message: `${field} must be true or false`
                    });
                }

                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid preference changes provided"
            });
        }

        const settings = await UserSettings.findOneAndUpdate(
            { user: req.user.id },
            {
                $set: updates,
                $setOnInsert: { user: req.user.id }
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        return res.status(200).json({
            success: true,
            message: "Preferences updated successfully",
            data: {
                theme: settings.theme,
                emailNotifications: settings.emailNotifications,
                taskReminders: settings.taskReminders,
                weeklySummary: settings.weeklySummary
            }
        });
    } catch (error) {
        console.error("Update preferences error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update preferences"
        });
    }
};

module.exports = {
    getSettings,
    updateProfile,
    changePassword,
    updatePreferences
};
