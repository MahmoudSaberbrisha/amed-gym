const express = require("express");
const router = express.Router();
const {
  getAllInbodyInvoices,
  getInbodyInvoiceById,
  createInbodyInvoice,
  updateInbodyInvoice,
  deleteInbodyInvoice,
  getInbodyInvoiceStatistics,
} = require("../controllers/inbodyInvoiceController");
const protect = require("../middlewares/protectionMiddleware");

// All routes are protected
router.use(protect);

router.route("/")
  .get(getAllInbodyInvoices)
  .post(createInbodyInvoice);

router.get("/statistics", getInbodyInvoiceStatistics);

router.route("/:id")
  .get(getInbodyInvoiceById)
  .put(updateInbodyInvoice)
  .delete(deleteInbodyInvoice);

module.exports = router;

