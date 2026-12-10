
const mongoose = require("mongoose");
const Calendar = require("../models/Calendar");

const CATEGORIES = ["Meeting", "Deadline", "Personal", "Other"];
const PRIORITIES = ["Low", "Medium", "High"];

const sendError = (res, status, message) => {
    return res.status(status).json({
        success: false,
        message
    });
};

const validateEvent = (body) => {
    const {
        title,
        startDate,
        endDate,
        category,
        priority
    } = body;

    if (typeof title !== "string" || !title.trim()) {
        return "Event title is required.";
    }

    if (title.trim().length > 100) {
        return "Title cannot exceed 100 characters.";
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (!startDate || Number.isNaN(start.getTime())) {
        return "A valid start date is required.";
    }

    if (!endDate || Number.isNaN(end.getTime())) {
        return "A valid end date is required.";
    }

    if (end < start) {
        return "End date must be after the start date.";
    }

    if (category && !CATEGORIES.includes(category)) {
        return "Invalid event category.";
    }

    if (priority && !PRIORITIES.includes(priority)) {
        return "Invalid event priority.";
    }

    if (
        body.description !== undefined &&
        (typeof body.description !== "string" ||
            body.description.length > 1000)
    ) {
        return "Description cannot exceed 1000 characters.";
    }

    if (
        body.location !== undefined &&
        (typeof body.location !== "string" ||
            body.location.length > 200)
    ) {
        return "Location cannot exceed 200 characters.";
    }

    if (
        body.allDay !== undefined &&
        typeof body.allDay !== "boolean"
    ) {
        return "All-day must be a boolean value.";
    }

    return null;
};

// GET ALL EVENTS FOR LOGGED-IN USER
const getEvents = async (req, res) => {
    try {
        const events = await Calendar.find({
            user: req.user.id
        }).sort({ startDate: 1 });

        return res.status(200).json({
            success: true,
            count: events.length,
            data: events
        });
    } catch (error) {
        console.error("Get calendar events:", error);

        return sendError(
            res,
            500,
            "Failed to fetch calendar events."
        );
    }
};

// GET SINGLE EVENT
const getEventById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return sendError(res, 400, "Invalid event ID.");
        }

        const event = await Calendar.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!event) {
            return sendError(res, 404, "Event not found.");
        }

        return res.status(200).json({
            success: true,
            data: event
        });
    } catch (error) {
        console.error("Get calendar event:", error);

        return sendError(res, 500, "Failed to fetch event.");
    }
};

// CREATE EVENT
const createEvent = async (req, res) => {
    try {
        const validationError = validateEvent(req.body);

        if (validationError) {
            return sendError(res, 400, validationError);
        }

        const {
            title,
            description,
            startDate,
            endDate,
            category,
            priority,
            location,
            allDay
        } = req.body;

        const event = await Calendar.create({
            user: req.user.id,
            title: title.trim(),
            description: description || "",
            startDate: new Date(startDate),
            endDate: new Date(endDate),
            category: category || "Meeting",
            priority: priority || "Medium",
            location: location || "",
            allDay: allDay === true
        });

        return res.status(201).json({
            success: true,
            message: "Event created successfully.",
            data: event
        });
    } catch (error) {
        console.error("Create calendar event:", error);

        return sendError(res, 500, "Failed to create event.");
    }
};

// UPDATE EVENT
const updateEvent = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return sendError(res, 400, "Invalid event ID.");
        }

        const validationError = validateEvent(req.body);

        if (validationError) {
            return sendError(res, 400, validationError);
        }

        const {
            title,
            description,
            startDate,
            endDate,
            category,
            priority,
            location,
            allDay
        } = req.body;

        const event = await Calendar.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            {
                title: title.trim(),
                description: description || "",
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                category: category || "Meeting",
                priority: priority || "Medium",
                location: location || "",
                allDay: allDay === true
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!event) {
            return sendError(res, 404, "Event not found.");
        }

        return res.status(200).json({
            success: true,
            message: "Event updated successfully.",
            data: event
        });
    } catch (error) {
        console.error("Update calendar event:", error);

        return sendError(res, 500, "Failed to update event.");
    }
};

// DELETE EVENT
const deleteEvent = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return sendError(res, 400, "Invalid event ID.");
        }

        const event = await Calendar.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!event) {
            return sendError(res, 404, "Event not found.");
        }

        return res.status(200).json({
            success: true,
            message: "Event deleted successfully."
        });
    } catch (error) {
        console.error("Delete calendar event:", error);

        return sendError(res, 500, "Failed to delete event.");
    }
};

module.exports = {
    getEvents,
    getEventById,
    createEvent,
    updateEvent,
    deleteEvent
};
