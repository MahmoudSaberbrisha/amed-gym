const express = require("express");
const router = express.Router();
const spaInvoiceController = require("../controllers/spaInvoiceController");
const protect = require("../middlewares/protectionMiddleware");

// All routes require authentication
router.use(protect);

// Get all spa invoices
router.get("/", spaInvoiceController.getAllSpaInvoices);

// Get spa invoice statistics
router.get("/statistics", spaInvoiceController.getSpaInvoiceStatistics);

// Get spa invoice by ID
router.get("/:id", spaInvoiceController.getSpaInvoiceById);

// Create spa invoice
router.post("/", spaInvoiceController.createSpaInvoice);

// Update spa invoice
router.put("/:id", spaInvoiceController.updateSpaInvoice);

// Delete spa invoice
router.delete("/:id", spaInvoiceController.deleteSpaInvoice);

module.exports = router;

