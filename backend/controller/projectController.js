
const mongoose = require("mongoose");
const Project = require("../models/Project");

// CREATE PROJECT
const createProject = async (req, res, next) => {
    try {
        const { title, description, status, priority, dueDate } = req.body || {};

        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Project title is required"
            });
        }

        const project = await Project.create({
            user: req.user.id,
            title: title.trim(),
            description,
            status,
            priority,
            dueDate: dueDate || null
        });

        return res.status(201).json({
            success: true,
            message: "Project created successfully",
            data: project
        });
    } catch (error) {
        return next(error);
    }
};

// GET ALL PROJECTS FOR LOGGED-IN USER
const getProjects = async (req, res, next) => {
    try {
        const projects = await Project.find({
            user: req.user.id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Projects fetched successfully",
            data: projects
        });
    } catch (error) {
        return next(error);
    }
};

// GET SINGLE PROJECT
const getProjectById = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        const project = await Project.findOne({
            _id: id,
            user: req.user.id
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Project fetched successfully",
            data: project
        });
    } catch (error) {
        return next(error);
    }
};

// UPDATE PROJECT
const updateProject = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        const { title, description, status, priority, dueDate } = req.body || {};
        const update = {};

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Project title cannot be empty"
                });
            }
            update.title = title.trim();
        }

        if (description !== undefined) update.description = description;
        if (status !== undefined) update.status = status;
        if (priority !== undefined) update.priority = priority;
        if (dueDate !== undefined) update.dueDate = dueDate || null;

        if (Object.keys(update).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No fields provided for update"
            });
        }

        const project = await Project.findOneAndUpdate(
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

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Project updated successfully",
            data: project
        });
    } catch (error) {
        return next(error);
    }
};

// DELETE PROJECT
const deleteProject = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        const project = await Project.findOneAndDelete({
            _id: id,
            user: req.user.id
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Project deleted successfully"
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject
};
