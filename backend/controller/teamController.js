
const mongoose = require("mongoose");
const TeamMember = require("../models/TeamMember");

const validStatuses = ["Active", "Inactive", "On Leave"];

const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// GET all team members
const getTeamMembers = async (req, res) => {
    try {
        const members = await TeamMember.find({
            owner: req.user.id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: members.length,
            data: members
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch team members"
        });
    }
};

// GET one team member
const getTeamMemberById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid team member ID"
            });
        }

        const member = await TeamMember.findOne({
            _id: req.params.id,
            owner: req.user.id
        });

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Team member not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: member
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch team member"
        });
    }
};

// CREATE team member
const createTeamMember = async (req, res) => {
    try {
        const {
            name,
            email,
            position,
            department,
            phone,
            location,
            status
        } = req.body;

        if (!name?.trim() || !email?.trim() ||
            !position?.trim() || !department?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Name, email, position and department are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (!validEmail.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address"
            });
        }

        if (status && !validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid member status"
            });
        }

        const member = await TeamMember.create({
            owner: req.user.id,
            name: name.trim(),
            email: normalizedEmail,
            position: position.trim(),
            department: department.trim(),
            phone: phone?.trim() || "",
            location: location?.trim() || "",
            status: status || "Active"
        });

        return res.status(201).json({
            success: true,
            message: "Team member added successfully",
            data: member
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "A team member with this email already exists"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to add team member"
        });
    }
};

// UPDATE team member
const updateTeamMember = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid team member ID"
            });
        }

        const allowedFields = [
            "name",
            "email",
            "position",
            "department",
            "phone",
            "location",
            "status"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (updates.name !== undefined) {
            updates.name = typeof updates.name === "string"
                ? updates.name.trim()
                : "";
        }

        if (updates.email !== undefined) {
            updates.email = typeof updates.email === "string"
                ? updates.email.trim().toLowerCase()
                : "";
        }

        for (const field of ["position", "department", "phone", "location"]) {
            if (updates[field] !== undefined) {
                updates[field] = typeof updates[field] === "string"
                    ? updates[field].trim()
                    : "";
            }
        }

        for (const field of ["name", "email", "position", "department"]) {
            if (updates[field] !== undefined && !updates[field]) {
                return res.status(400).json({
                    success: false,
                    message: `${field} is required`
                });
            }
        }

        if (updates.email && !validEmail.test(updates.email)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address"
            });
        }

        if (updates.status && !validStatuses.includes(updates.status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid member status"
            });
        }

        const member = await TeamMember.findOneAndUpdate(
            {
                _id: req.params.id,
                owner: req.user.id
            },
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Team member not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Team member updated successfully",
            data: member
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "A team member with this email already exists"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to update team member"
        });
    }
};

// DELETE team member
const deleteTeamMember = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid team member ID"
            });
        }

        const member = await TeamMember.findOneAndDelete({
            _id: req.params.id,
            owner: req.user.id
        });

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Team member not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Team member deleted successfully"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to delete team member"
        });
    }
};

module.exports = {
    getTeamMembers,
    getTeamMemberById,
    createTeamMember,
    updateTeamMember,
    deleteTeamMember
};
