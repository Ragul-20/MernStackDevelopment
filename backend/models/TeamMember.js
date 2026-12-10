
const mongoose = require("mongoose");

const teamMemberSchema = new mongoose.Schema(
    {
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
            maxlength: 100
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            trim: true,
            lowercase: true,
            maxlength: 150
        },
        position: {
            type: String,
            required: [true, "Position is required"],
            trim: true,
            maxlength: 100
        },
        department: {
            type: String,
            required: [true, "Department is required"],
            trim: true,
            maxlength: 100
        },
        phone: {
            type: String,
            trim: true,
            maxlength: 25,
            default: ""
        },
        location: {
            type: String,
            trim: true,
            maxlength: 100,
            default: ""
        },
        status: {
            type: String,
            enum: ["Active", "Inactive", "On Leave"],
            default: "Active"
        }
    },
    {
        timestamps: true
    }
);

// Each dashboard owner can have one entry per email address.
teamMemberSchema.index(
    { owner: 1, email: 1 },
    { unique: true }
);

module.exports = mongoose.model("TeamMember", teamMemberSchema);
