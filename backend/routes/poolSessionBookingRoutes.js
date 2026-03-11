const express = require("express");
const router = express.Router();

const poolSessionBookingController = require("../controllers/poolSessionBookingController");
const protect = require("../middlewares/protectionMiddleware");
const restrictionMiddleware = require("../middlewares/restrictionMiddleware");

router.use(protect);

router
  .route("/")
  .get(poolSessionBookingController.getAllBookings)
  .post(restrictionMiddleware("admin", "manager", "receptionist"), poolSessionBookingController.createBooking);

router
  .route("/stats")
  .get(poolSessionBookingController.getBookingStats);

router
  .route("/:id")
  .get(poolSessionBookingController.getBooking)
  .patch(restrictionMiddleware("admin", "manager", "receptionist"), poolSessionBookingController.updateBooking)
  .delete(restrictionMiddleware("admin", "manager"), poolSessionBookingController.deleteBooking);

router
  .route("/:id/checkin")
  .patch(restrictionMiddleware("admin", "manager", "receptionist"), poolSessionBookingController.checkInBooking);

router
  .route("/:id/checkout")
  .patch(restrictionMiddleware("admin", "manager", "receptionist"), poolSessionBookingController.checkOutBooking);

module.exports = router;
