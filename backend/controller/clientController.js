
const mongoose = require("mongoose");
const Client = require("../models/Client");

const ALLOWED_STATUSES = ["Lead", "Active", "Inactive"];

const ALLOWED_FIELDS = [
    "name",
    "email",
    "phone",
    "company",
    "status",
    "notes"
];

const validateClientData = (data) => {
    if (
        data.name !== undefined &&
        (typeof data.name !== "string" || !data.name.trim())
    ) {
        return "Client name is required";
    }

    if (data.email !== undefined) {
        if (
            typeof data.email !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())
        ) {
            return "Please provide a valid email address";
        }
    }

    if (
        data.status !== undefined &&
        !ALLOWED_STATUSES.includes(data.status)
    ) {
        return "Invalid client status";
    }

    for (const field of ["phone", "company", "notes"]) {
        if (
            data[field] !== undefined &&
            typeof data[field] !== "string"
        ) {
            return `Invalid ${field} value`;
        }
    }

    return null;
};

// GET ALL CLIENTS
const getClients = async (req, res, next) => {
    try {
        const clients = await Client.find({
            user: req.user.id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Clients fetched successfully",
            data: clients
        });
    } catch (error) {
        next(error);
    }
};

// CREATE CLIENT
const createClient = async (req, res, next) => {
    try {
        const validationError = validateClientData(req.body);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const {
            name,
            email,
            phone,
            company,
            status,
            notes
        } = req.body;

        if (!name || !email) {
            return res.status(400).json({
                success: false,
                message: "Name and email are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingClient = await Client.findOne({
            user: req.user.id,
            email: normalizedEmail
        });

        if (existingClient) {
            return res.status(409).json({
                success: false,
                message: "A client with this email already exists"
            });
        }

        const client = await Client.create({
            user: req.user.id,
            name: name.trim(),
            email: normalizedEmail,
            phone,
            company,
            status,
            notes
        });

        return res.status(201).json({
            success: true,
            message: "Client created successfully",
            data: client
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "A client with this email already exists"
            });
        }

        next(error);
    }
};

// GET SINGLE CLIENT
const getClientById = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid client ID"
            });
        }

        const client = await Client.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!client) {
            return res.status(404).json({
                success: false,
                message: "Client not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Client fetched successfully",
            data: client
        });
    } catch (error) {
        next(error);
    }
};

// UPDATE CLIENT
const updateClient = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid client ID"
            });
        }

        const updates = {};

        ALLOWED_FIELDS.forEach(field => {
            if (Object.prototype.hasOwnProperty.call(req.body, field)) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid update fields provided"
            });
        }

        const validationError = validateClientData(updates);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        if (updates.name !== undefined) {
            updates.name = updates.name.trim();
        }

        if (updates.email !== undefined) {
            updates.email = updates.email.trim().toLowerCase();
        }

        const client = await Client.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!client) {
            return res.status(404).json({
                success: false,
                message: "Client not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Client updated successfully",
            data: client
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "A client with this email already exists"
            });
        }

        next(error);
    }
};

// DELETE CLIENT
const deleteClient = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid client ID"
            });
        }

        const client = await Client.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!client) {
            return res.status(404).json({
                success: false,
                message: "Client not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Client deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getClients,
    createClient,
    getClientById,
    updateClient,
    deleteClient
};
