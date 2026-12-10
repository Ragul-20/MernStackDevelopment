const crypto = require("crypto");
const mongoose = require("mongoose");
const { PutObjectCommand, GetObjectCommand, DeleteObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const User = require("../models/User");
const Task = require("../models/Task");
const s3 = require("../config/s3");
const { isS3Configured } = require("../config/s3");

const MIME_TO_EXTENSION = {
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif"
};

/**
 * Fetch all users (admin only).
 */
const getusers = async (req, res, next) => {
    try {
        const users = await User.find().select("-password").sort({ createdAt: -1 });
        return res.status(200).json({
            success: true,
            message: "Data fetched successfully",
            data: users
        });
    } catch (error) {
        return next(error);
    }
};

/**
 * Fetch the authenticated user's profile.
 */
const getuserbyid = async (req, res, next) => {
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
            message: "User fetched successfully",
            data: user
        });
    } catch (error) {
        return next(error);
    }
};

/**
 * Update a user profile by ID (admin only).
 */
const updateuserprofile = async (req, res, next) => {
    try {
        const { id, name, email, age, role } = req.body || {};

        if (!id || !mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Valid user ID is required"
            });
        }

        const update = {};
        if (name !== undefined) update.name = typeof name === "string" ? name.trim() : name;
        if (email !== undefined) update.email = typeof email === "string" ? email.trim().toLowerCase() : email;
        if (age !== undefined) update.age = Number(age);
        if (role !== undefined) {
            if (!["user", "admin"].includes(role)) {
                return res.status(400).json({
                    success: false,
                    message: "Role must be 'user' or 'admin'"
                });
            }
            update.role = role;
        }

        if (Object.keys(update).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update"
            });
        }

        const updatedUser = await User.findByIdAndUpdate(id, update, {
            returnDocument: "after",
            runValidators: true
        }).select("-password");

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
        return next(error);
    }
};

/**
 * Allow an authenticated user to update their own basic profile fields.
 */
const updateOwnProfile = async (req, res, next) => {
    try {
        const { name, age } = req.body || {};
        const update = {};

        if (name !== undefined) update.name = typeof name === "string" ? name.trim() : name;
        if (age !== undefined) update.age = Number(age);

        if (Object.keys(update).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update"
            });
        }

        const updatedUser = await User.findByIdAndUpdate(req.user.id, update, {
            returnDocument: "after",
            runValidators: true
        }).select("-password");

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
        return next(error);
    }
};

/**
 * Upload or replace the authenticated user's profile photo in AWS S3.
 */
const uploadProfilePhoto = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload an image"
            });
        }

        if (!isS3Configured()) {
            return res.status(503).json({
                success: false,
                message: "AWS S3 storage is not configured"
            });
        }

        const fileExtension = MIME_TO_EXTENSION[req.file.mimetype];
        if (!fileExtension) {
            return res.status(400).json({
                success: false,
                message: "Unsupported image format"
            });
        }

        const existingUser = await User.findById(req.user.id).select("profilePhotoKey");
        if (!existingUser) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const fileName = `profile-photos/${req.user.id}/${crypto.randomUUID()}.${fileExtension}`;

        await s3.send(
            new PutObjectCommand({
                Bucket: process.env.AWS_S3_BUCKET_NAME,
                Key: fileName,
                Body: req.file.buffer,
                ContentType: req.file.mimetype
            })
        );

        const previousKey = existingUser.profilePhotoKey;
        existingUser.profilePhotoKey = fileName;
        await existingUser.save();

        if (previousKey && previousKey !== fileName) {
            s3.send(
                new DeleteObjectCommand({
                    Bucket: process.env.AWS_S3_BUCKET_NAME,
                    Key: previousKey
                })
            ).catch((cleanupError) => {
                console.warn("Previous S3 photo cleanup failed:", cleanupError.message);
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile photo uploaded successfully",
            imageKey: fileName
        });
    } catch (error) {
        console.error("Profile photo upload error:", error.message);
        return next(error);
    }
};

/**
 * Generate a temporary presigned URL for the authenticated user's profile photo.
 */
const getProfilePhoto = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id).select("profilePhotoKey");
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (!user.profilePhotoKey) {
            return res.status(404).json({
                success: false,
                message: "Profile photo not found"
            });
        }

        if (!isS3Configured()) {
            return res.status(503).json({
                success: false,
                message: "AWS S3 storage is not configured"
            });
        }

        const command = new GetObjectCommand({
            Bucket: process.env.AWS_S3_BUCKET_NAME,
            Key: user.profilePhotoKey
        });

        const imageUrl = await getSignedUrl(s3, command, {
            expiresIn: 3600
        });

        return res.status(200).json({
            success: true,
            message: "Profile photo retrieved successfully",
            imageUrl
        });
    } catch (error) {
        console.error("Profile photo retrieval error:", error.message);
        return next(error);
    }
};
const createTask = async (req, res, next) => {
    try {
        const { title, description, priority, status, dueDate } = req.body || {};

        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Task title is required"
            });
        }

        const task = await Task.create({
            user: req.user.id,
            title: title.trim(),
            description,
            priority,
            status,
            dueDate: dueDate || null
        });

        return res.status(201).json({
            success: true,
            message: "Task created successfully",
            data: task
        });

    } catch (error) {
        return next(error);
    }
};


// GET ALL TASKS OF LOGGED-IN USER
const getTasks = async (req, res, next) => {
    try {
        const tasks = await Task.find({
            user: req.user.id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Tasks fetched successfully",
            data: tasks
        });

    } catch (error) {
        return next(error);
    }
};


// GET SINGLE TASK
const getTaskById = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        const task = await Task.findOne({
            _id: id,
            user: req.user.id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task fetched successfully",
            data: task
        });

    } catch (error) {
        return next(error);
    }
};


// UPDATE TASK
const updateTask = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        const { title, description, priority, status, dueDate } = req.body || {};

        const update = {};

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Task title cannot be empty"
                });
            }
            update.title = title.trim();
        }

        if (description !== undefined) update.description = description;
        if (priority !== undefined) update.priority = priority;
        if (status !== undefined) update.status = status;
        if (dueDate !== undefined) update.dueDate = dueDate || null;

        if (Object.keys(update).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No fields provided for update"
            });
        }

        const task = await Task.findOneAndUpdate(
            {
                _id: id,
                user: req.user.id
            },
            update,
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task updated successfully",
            data: task
        });

    } catch (error) {
        return next(error);
    }
};


// DELETE TASK
const deleteTask = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        const task = await Task.findOneAndDelete({
            _id: id,
            user: req.user.id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });

    } catch (error) {
        return next(error);
    }
};

module.exports = {
    getusers,
    getuserbyid,
    updateuserprofile,
    updateOwnProfile,
    uploadProfilePhoto,
    getProfilePhoto,
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
};