
const mongoose = require("mongoose");

const clientSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
            maxlength: 150
        },

        phone: {
            type: String,
            trim: true,
            maxlength: 25,
            default: ""
        },

        company: {
            type: String,
            trim: true,
            maxlength: 120,
            default: ""
        },

        status: {
            type: String,
            enum: ["Lead", "Active", "Inactive"],
            default: "Lead"
        },

        notes: {
            type: String,
            trim: true,
            maxlength: 2000,
            default: ""
        }
    },
    { timestamps: true }
);

// A user cannot create duplicate client email records.
clientSchema.index({ user: 1, email: 1 }, { unique: true });

module.exports = mongoose.model("Client", clientSchema);
