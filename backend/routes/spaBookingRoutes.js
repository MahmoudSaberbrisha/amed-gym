const express = require("express");
const router = express.Router();
const spaBookingController = require("../controllers/spaBookingController");
const protect = require("../middlewares/protectionMiddleware");

// All routes require authentication
router.use(protect);

// Get all spa bookings
router.get("/", spaBookingController.getAllSpaBookings);

// Get spa booking statistics
router.get("/statistics", spaBookingController.getSpaBookingStatistics);

// Get spa booking by ID
router.get("/:id", spaBookingController.getSpaBookingById);

// Create spa booking
router.post("/", spaBookingController.createSpaBooking);

// Update spa booking
router.put("/:id", spaBookingController.updateSpaBooking);

// Delete spa booking
router.delete("/:id", spaBookingController.deleteSpaBooking);

module.exports = router;

