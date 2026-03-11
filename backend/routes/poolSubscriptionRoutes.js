const express = require("express");
const router = express.Router();

const poolSubscriptionController = require("../controllers/poolSubscriptionController");
const protect = require("../middlewares/protectionMiddleware");
const restrictionMiddleware = require("../middlewares/restrictionMiddleware");

router.use(protect);

router
  .route("/")
  .get(poolSubscriptionController.getAllSubscriptions)
  .post(restrictionMiddleware("admin", "manager", "receptionist"), poolSubscriptionController.createSubscription);

router
  .route("/stats")
  .get(poolSubscriptionController.getSubscriptionStats);

router
  .route("/:id")
  .get(poolSubscriptionController.getSubscription)
  .patch(restrictionMiddleware("admin", "manager"), poolSubscriptionController.updateSubscription)
  .delete(restrictionMiddleware("admin", "manager"), poolSubscriptionController.deleteSubscription);

module.exports = router;
