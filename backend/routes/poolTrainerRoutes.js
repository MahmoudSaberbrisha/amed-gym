const express = require("express");
const router = express.Router();

const poolTrainerController = require("../controllers/poolTrainerController");
const protect = require("../middlewares/protectionMiddleware");
const restrictionMiddleware = require("../middlewares/restrictionMiddleware");

router.use(protect);

router
  .route("/")
  .get(poolTrainerController.getAllTrainers)
  .post(restrictionMiddleware("admin", "manager"), poolTrainerController.createTrainer);

router
  .route("/stats")
  .get(poolTrainerController.getTrainerStats);

router
  .route("/:id")
  .get(poolTrainerController.getTrainer)
  .patch(restrictionMiddleware("admin", "manager"), poolTrainerController.updateTrainer)
  .delete(restrictionMiddleware("admin", "manager"), poolTrainerController.deleteTrainer);

router
  .route("/:id/schedule")
  .get(poolTrainerController.getTrainerSchedule);

module.exports = router;
