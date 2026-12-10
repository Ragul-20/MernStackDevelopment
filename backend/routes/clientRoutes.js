
const express = require("express");
const router = express.Router();

const authmiddleware = require("../middleware/authmiddleware");

const {
    getClients,
    createClient,
    getClientById,
    updateClient,
    deleteClient
} = require("../controller/clientController");

// Require a valid JWT for every client endpoint.
router.use(authmiddleware);

router.route("/")
    .get(getClients)
    .post(createClient);

router.route("/:id")
    .get(getClientById)
    .put(updateClient)
    .delete(deleteClient);

module.exports = router;
