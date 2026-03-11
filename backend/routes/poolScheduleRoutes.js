const express = require("express");
const router = express.Router();

const poolScheduleController = require("../controllers/poolScheduleController");
const protect = require("../middlewares/protectionMiddleware");
const restrictionMiddleware = require("../middlewares/restrictionMiddleware");

router.use(protect);

router
  .route("/")
  .get(poolScheduleController.getAllSchedules)
  .post(restrictionMiddleware("admin", "manager", "trainer"), poolScheduleController.createSchedule);

router
  .route("/weekly")
  .get(poolScheduleController.getWeeklySchedule);

router
  .route("/available-slots")
  .get(poolScheduleController.getAvailableSlots);

router
  .route("/:id")
  .get(poolScheduleController.getSchedule)
  .patch(restrictionMiddleware("admin", "manager", "trainer"), poolScheduleController.updateSchedule)
  .delete(restrictionMiddleware("admin", "manager"), poolScheduleController.deleteSchedule);

module.exports = router;
