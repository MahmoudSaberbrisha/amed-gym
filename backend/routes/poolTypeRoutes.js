const express = require("express");
const router = express.Router();

const poolTypeController = require("../controllers/poolTypeController");
const protect = require("../middlewares/protectionMiddleware");
const restrictionMiddleware = require("../middlewares/restrictionMiddleware");

router.use(protect);

router
  .route("/")
  .get(poolTypeController.getAllPoolTypes)
  .post(restrictionMiddleware("admin", "manager"), poolTypeController.createPoolType);

router
  .route("/:id")
  .get(poolTypeController.getPoolType)
  .patch(restrictionMiddleware("admin", "manager"), poolTypeController.updatePoolType)
  .delete(restrictionMiddleware("admin", "manager"), poolTypeController.deletePoolType);

module.exports = router;
