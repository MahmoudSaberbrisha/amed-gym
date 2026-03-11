const express = require('express');
const stadiumController = require('../controllers/stadiumController');
const protect = require('../middlewares/protectionMiddleware');
const restrictionMiddleware = require('../middlewares/restrictionMiddleware');

const router = express.Router();

// Stadium routes
router
  .route('/')
  .get(protect, restrictionMiddleware('admin', 'manager', 'stadium-manager'), stadiumController.getAllStadiums)
  .post(protect, restrictionMiddleware('admin', 'manager', 'stadium-manager'), stadiumController.createStadium);

router
  .route('/:id')
  .get(protect, restrictionMiddleware('admin', 'manager', 'stadium-manager'), stadiumController.getStadium)
  .patch(protect, restrictionMiddleware('admin', 'manager', 'stadium-manager'), stadiumController.updateStadium)
  .delete(protect, restrictionMiddleware('admin', 'manager'), stadiumController.deleteStadium);

// Coach routes
router
  .route('/coaches')
  .get(protect, restrictionMiddleware('admin', 'manager', 'stadium-manager'), stadiumController.getAllCoaches)
  .post(protect, restrictionMiddleware('admin', 'manager', 'stadium-manager'), stadiumController.createCoach);

router
  .route('/coaches/:id')
  .get(protect, restrictionMiddleware('admin', 'manager', 'stadium-manager'), stadiumController.getCoach)
  .patch(protect, restrictionMiddleware('admin', 'manager', 'stadium-manager'), stadiumController.updateCoach)
  .delete(protect, restrictionMiddleware('admin', 'manager'), stadiumController.deleteCoach);

// Subscription routes
router
  .route('/subscriptions')
  .get(protect, restrictionMiddleware('admin', 'manager', 'stadium-manager', 'reception'), stadiumController.getAllSubscriptions)
  .post(protect, restrictionMiddleware('admin', 'manager', 'stadium-manager', 'reception'), stadiumController.createSubscription);

router
  .route('/subscriptions/:id')
  .get(protect, restrictionMiddleware('admin', 'manager', 'stadium-manager', 'reception'), stadiumController.getSubscription)
  .patch(protect, restrictionMiddleware('admin', 'manager', 'stadium-manager'), stadiumController.updateSubscription)
  .delete(protect, restrictionMiddleware('admin', 'manager'), stadiumController.deleteSubscription);

// Utility routes
router.get('/availability/check', protect, stadiumController.checkAvailability);
router.get('/stats', protect, restrictionMiddleware('admin', 'manager'), stadiumController.getStadiumStats);

module.exports = router;
