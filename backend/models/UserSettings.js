
const mongoose = require("mongoose");

const userSettingsSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
            index: true
        },
        theme: {
            type: String,
            enum: ["light", "dark", "system"],
            default: "light"
        },
        emailNotifications: {
            type: Boolean,
            default: true
        },
        taskReminders: {
            type: Boolean,
            default: true
        },
        weeklySummary: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("UserSettings", userSettingsSchema);
