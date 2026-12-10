
const mongoose = require("mongoose");

const calendarSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        description: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ""
        },

        startDate: {
            type: Date,
            required: true
        },

        endDate: {
            type: Date,
            required: true
        },

        category: {
            type: String,
            enum: ["Meeting", "Deadline", "Personal", "Other"],
            default: "Meeting"
        },

        priority: {
            type: String,
            enum: ["Low", "Medium", "High"],
            default: "Medium"
        },

        location: {
            type: String,
            trim: true,
            maxlength: 200,
            default: ""
        },

        allDay: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

calendarSchema.index({ user: 1, startDate: 1 });

module.exports = mongoose.model("Calendar", calendarSchema);
