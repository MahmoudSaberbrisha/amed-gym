const { SpaInvoice, Member, Service, Branch } = require("../Model/index");
const { Op } = require("sequelize");
const catchAsync = require("../utils/catchAsync");

// Generate invoice number
const generateInvoiceNumber = async () => {
  const count = await SpaInvoice.count();
  const year = new Date().getFullYear();
  const number = String(count + 1).padStart(6, "0");
  return `SPA-${year}-${number}`;
};

// Get all spa invoices
exports.getAllSpaInvoices = catchAsync(async (req, res) => {
  const { search, memberId, serviceId, branchId, status, startDate, endDate } = req.query;

  const where = {};
  
  if (search) {
    where[Op.or] = [
      { invoiceNumber: { [Op.like]: `%${search}%` } },
    ];
  }
  
  if (memberId) where.memberId = memberId;
  if (serviceId) where.serviceId = serviceId;
  if (branchId) where.branchId = branchId;
  if (status) where.status = status;
  
  if (startDate || endDate) {
    where.invoiceDate = {};
    if (startDate) where.invoiceDate[Op.gte] = startDate;
    if (endDate) where.invoiceDate[Op.lte] = endDate;
  }
  
  where.isActive = true;

  const invoices = await SpaInvoice.findAll({
    where,
    include: [
      {
        model: Member,
        as: "member",
        attributes: ["id", "name", "memberCode", "phone"],
        required: false,
      },
      {
        model: Service,
        as: "service",
        attributes: ["id", "arabicName", "englishName", "price"],
        required: false,
      },
      {
        model: Branch,
        as: "branch",
        attributes: ["id", "arabicName", "englishName"],
        required: false,
      },
    ],
    order: [["createdAt", "DESC"]],
  });

  res.json({
    success: true,
    data: { invoices },
    count: invoices.length,
  });
});

// Get spa invoice by ID
exports.getSpaInvoiceById = catchAsync(async (req, res) => {
  const { id } = req.params;
  
  const invoice = await SpaInvoice.findByPk(id, {
    include: [
      {
        model: Member,
        as: "member",
        attributes: ["id", "name", "memberCode", "phone"],
        required: false,
      },
      {
        model: Service,
        as: "service",
        attributes: ["id", "arabicName", "englishName", "price"],
        required: false,
      },
      {
        model: Branch,
        as: "branch",
        attributes: ["id", "arabicName", "englishName"],
        required: false,
      },
    ],
  });

  if (!invoice) {
    return res.status(404).json({
      success: false,
      message: "Spa invoice not found",
    });
  }

  res.json({
    success: true,
    data: { invoice },
  });
});

// Create spa invoice
exports.createSpaInvoice = catchAsync(async (req, res) => {
  const invoiceData = { ...req.body };

  // Generate invoice number if not provided
  if (!invoiceData.invoiceNumber) {
    invoiceData.invoiceNumber = await generateInvoiceNumber();
  }

  // Calculate total amount if not provided
  if (!invoiceData.totalAmount && invoiceData.price && invoiceData.quantity) {
    invoiceData.totalAmount = parseFloat(invoiceData.price) * parseInt(invoiceData.quantity);
  }

  // Validate required fields
  if (!invoiceData.memberId || !invoiceData.serviceId || !invoiceData.branchId || !invoiceData.price) {
    return res.status(400).json({
      success: false,
      message: "Missing required fields: memberId, serviceId, branchId, and price are required",
    });
  }

  // Set invoice date if not provided
  if (!invoiceData.invoiceDate) {
    invoiceData.invoiceDate = new Date();
  }

  const invoice = await SpaInvoice.create(invoiceData);

  const invoiceWithRelations = await SpaInvoice.findByPk(invoice.id, {
    include: [
      {
        model: Member,
        as: "member",
        attributes: ["id", "name", "memberCode", "phone"],
        required: false,
      },
      {
        model: Service,
        as: "service",
        attributes: ["id", "arabicName", "englishName", "price"],
        required: false,
      },
      {
        model: Branch,
        as: "branch",
        attributes: ["id", "arabicName", "englishName"],
        required: false,
      },
    ],
  });

  res.status(201).json({
    success: true,
    message: "Spa invoice created successfully",
    data: { invoice: invoiceWithRelations },
  });
});

// Update spa invoice
exports.updateSpaInvoice = catchAsync(async (req, res) => {
  const { id } = req.params;
  const invoiceData = { ...req.body };

  // Recalculate total amount if price or quantity changed
  if (invoiceData.price || invoiceData.quantity) {
    const invoice = await SpaInvoice.findByPk(id);
    const price = invoiceData.price || invoice.price;
    const quantity = invoiceData.quantity || invoice.quantity;
    invoiceData.totalAmount = parseFloat(price) * parseInt(quantity);
  }

  const invoice = await SpaInvoice.findByPk(id);
  if (!invoice) {
    return res.status(404).json({
      success: false,
      message: "Spa invoice not found",
    });
  }

  await invoice.update(invoiceData);

  const invoiceWithRelations = await SpaInvoice.findByPk(id, {
    include: [
      {
        model: Member,
        as: "member",
        attributes: ["id", "name", "memberCode", "phone"],
        required: false,
      },
      {
        model: Service,
        as: "service",
        attributes: ["id", "arabicName", "englishName", "price"],
        required: false,
      },
      {
        model: Branch,
        as: "branch",
        attributes: ["id", "arabicName", "englishName"],
        required: false,
      },
    ],
  });

  res.json({
    success: true,
    message: "Spa invoice updated successfully",
    data: { invoice: invoiceWithRelations },
  });
});

// Delete spa invoice
exports.deleteSpaInvoice = catchAsync(async (req, res) => {
  const { id } = req.params;
  
  const invoice = await SpaInvoice.findByPk(id);
  if (!invoice) {
    return res.status(404).json({
      success: false,
      message: "Spa invoice not found",
    });
  }

  await invoice.update({ isActive: false });

  res.json({
    success: true,
    message: "Spa invoice deleted successfully",
  });
});

// Get spa invoice statistics
exports.getSpaInvoiceStatistics = catchAsync(async (req, res) => {
  const { startDate, endDate } = req.query;
  
  const where = { isActive: true };
  
  if (startDate || endDate) {
    where.invoiceDate = {};
    if (startDate) where.invoiceDate[Op.gte] = startDate;
    if (endDate) where.invoiceDate[Op.lte] = endDate;
  }

  const totalInvoices = await SpaInvoice.count({ where });
  const totalRevenue = await SpaInvoice.sum("totalAmount", { where }) || 0;
  
  // Monthly invoices
  const currentMonth = new Date();
  currentMonth.setDate(1);
  currentMonth.setHours(0, 0, 0, 0);
  
  const monthlyWhere = {
    ...where,
    invoiceDate: { [Op.gte]: currentMonth },
  };
  const monthlyInvoices = await SpaInvoice.count({ where: monthlyWhere });

  res.json({
    success: true,
    data: {
      totalInvoices,
      totalRevenue: parseFloat(totalRevenue),
      monthlyInvoices,
      averageInvoice: totalInvoices > 0 ? parseFloat(totalRevenue) / totalInvoices : 0,
    },
  });
});

