const express = require("express");
const router = express.Router();
const hallController = require("../controllers/hallController");

// Hall booking routes
router.route("/")
  .get(hallController.getAllHallBookings)
  .post(hallController.createHallBooking);

router.get("/statistics", hallController.getHallBookingStatistics);

router.route("/:id")
  .get(hallController.getHallBookingById)
  .put(hallController.updateHallBooking)
  .delete(hallController.deleteHallBooking);

module.exports = router;

