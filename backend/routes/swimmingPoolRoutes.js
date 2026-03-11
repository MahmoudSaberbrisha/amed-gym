const express = require("express");
const router = express.Router();

const swimmingPoolController = require("../controllers/swimmingPoolController");
const protect = require("../middlewares/protectionMiddleware");
const restrictionMiddleware = require("../middlewares/restrictionMiddleware");


router
  .route("/")
  .get(swimmingPoolController.getAllPools)
  .post(restrictionMiddleware("admin", "manager"), swimmingPoolController.createPool);

router
  .route("/stats")
  .get(swimmingPoolController.getPoolStats);

router
  .route("/:id")
  .get(swimmingPoolController.getPool)
  .patch(restrictionMiddleware("admin", "manager"), swimmingPoolController.updatePool)
  .delete(restrictionMiddleware("admin", "manager"), swimmingPoolController.deletePool);

module.exports = router;
