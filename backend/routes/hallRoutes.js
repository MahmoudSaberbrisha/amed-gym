const express = require("express");
const router = express.Router();
const hallController = require("../controllers/hallController");

// Hall routes
router.route("/")
  .get(hallController.getAllHalls)
  .post(hallController.createHall);

router.get("/statistics", hallController.getHallStatistics);

router.route("/:id")
  .get(hallController.getHallById)
  .put(hallController.updateHall)
  .delete(hallController.deleteHall);

module.exports = router;

