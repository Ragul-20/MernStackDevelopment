const express = require("express");
const router = express.Router();

const authmiddleware = require("../middleware/authmiddleware");

const {
    getEvents,
    createEvent,
    getEventById,
    updateEvent,
    deleteEvent
} = require("../controller/calendarController");

router.use(authmiddleware);

router.route("/")
    .get(getEvents)
    .post(createEvent);

router.route("/:id")
    .get(getEventById)
    .put(updateEvent)
    .delete(deleteEvent);

module.exports = router;