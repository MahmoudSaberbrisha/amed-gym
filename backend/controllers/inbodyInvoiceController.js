const { InbodyInvoice, Member, Service, Branch } = require("../Model/index");
const { Op } = require("sequelize");

// Generate invoice number
const generateInvoiceNumber = async () => {
  const prefix = "INBODY-";
  const today = new Date();
  const dateStr = today.toISOString().split("T")[0].replace(/-/g, "");

  const lastInvoice = await InbodyInvoice.findOne({
    where: {
      invoiceNumber: { [Op.like]: `${prefix}${dateStr}%` },
    },
    order: [["invoiceNumber", "DESC"]],
  });

  let sequence = 1;
  if (lastInvoice) {
    const lastSeq = parseInt(lastInvoice.invoiceNumber.split("-").pop());
    sequence = lastSeq + 1;
  }

  return `${prefix}${dateStr}-${sequence.toString().padStart(4, "0")}`;
};

// Get all InBody invoices
exports.getAllInbodyInvoices = async (req, res) => {
  try {
    const { search, status, startDate, endDate, branchId, isMember } = req.query;

    const where = { isActive: true };
    if (search) {
      where[Op.or] = [
        { invoiceNumber: { [Op.like]: `%${search}%` } },
        { customerName: { [Op.like]: `%${search}%` } },
      ];
    }
    if (status) {
      where.status = status;
    }
    if (startDate && endDate) {
      where.invoiceDate = {
        [Op.between]: [startDate, endDate],
      };
    } else if (startDate) {
      where.invoiceDate = { [Op.gte]: startDate };
    } else if (endDate) {
      where.invoiceDate = { [Op.lte]: endDate };
    }
    if (branchId) {
      where.branchId = branchId;
    }
    if (isMember !== undefined) {
      where.isMember = isMember === "true";
    }

    const invoices = await InbodyInvoice.findAll({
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
      order: [["invoiceDate", "DESC"], ["invoiceTime", "DESC"]],
    });

    res.json({
      success: true,
      data: {
        invoices: invoices,
      },
      count: invoices.length,
    });
  } catch (error) {
    console.error("Error fetching InBody invoices:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching InBody invoices",
      error: error.message,
    });
  }
};

// Get InBody invoice by ID
exports.getInbodyInvoiceById = async (req, res) => {
  try {
    const { id } = req.params;

    const invoice = await InbodyInvoice.findByPk(id, {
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
        message: "InBody invoice not found",
      });
    }

    res.json({
      success: true,
      data: invoice,
    });
  } catch (error) {
    console.error("Error fetching InBody invoice:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching InBody invoice",
      error: error.message,
    });
  }
};

// Create InBody invoice
exports.createInbodyInvoice = async (req, res) => {
  try {
    const {
      isMember,
      memberId,
      customerName,
      serviceId,
      branchId,
      price,
      invoiceDate,
      invoiceTime,
      notes,
    } = req.body;

    // Validate required fields
    if (!serviceId || !branchId || !price || !invoiceDate || !invoiceTime) {
      return res.status(400).json({
        success: false,
        message: "يرجى إدخال جميع الحقول المطلوبة",
      });
    }

    // Validate member or customer name
    if (isMember) {
      if (!memberId) {
        return res.status(400).json({
          success: false,
          message: "يرجى اختيار العضو",
        });
      }
    } else {
      if (!customerName || customerName.trim() === "") {
        return res.status(400).json({
          success: false,
          message: "يرجى إدخال اسم العميل",
        });
      }
    }

    // Validate service exists
    const service = await Service.findByPk(serviceId);
    if (!service) {
      return res.status(404).json({
        success: false,
        message: "الخدمة غير موجودة",
      });
    }

    // Generate invoice number
    const invoiceNumber = await generateInvoiceNumber();

    // Create invoice
    const invoice = await InbodyInvoice.create({
      invoiceNumber,
      isMember: isMember === true || isMember === "true",
      memberId: isMember ? memberId : null,
      customerName: isMember ? null : customerName,
      serviceId,
      branchId,
      price: parseFloat(price),
      invoiceDate,
      invoiceTime,
      notes: notes || null,
      status: "paid", // Default to paid since invoice is created after payment
      isActive: true,
    });

    // Fetch invoice with relations
    const invoiceWithRelations = await InbodyInvoice.findByPk(invoice.id, {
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
      message: "تم إنشاء فاتورة InBody بنجاح",
      data: invoiceWithRelations,
    });
  } catch (error) {
    console.error("Error creating InBody invoice:", error);
    res.status(500).json({
      success: false,
      message: "Error creating InBody invoice",
      error: error.message,
    });
  }
};

// Update InBody invoice
exports.updateInbodyInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      isMember,
      memberId,
      customerName,
      serviceId,
      branchId,
      price,
      invoiceDate,
      invoiceTime,
      notes,
      status,
    } = req.body;

    const invoice = await InbodyInvoice.findByPk(id);
    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: "فاتورة InBody غير موجودة",
      });
    }

    // Validate member or customer name if changed
    if (isMember !== undefined) {
      if (isMember === true || isMember === "true") {
        if (!memberId) {
          return res.status(400).json({
            success: false,
            message: "يرجى اختيار العضو",
          });
        }
      } else {
        if (!customerName || customerName.trim() === "") {
          return res.status(400).json({
            success: false,
            message: "يرجى إدخال اسم العميل",
          });
        }
      }
    }

    // Update invoice
    await invoice.update({
      isMember: isMember !== undefined ? (isMember === true || isMember === "true") : invoice.isMember,
      memberId: isMember !== undefined ? (isMember ? memberId : null) : invoice.memberId,
      customerName: isMember !== undefined ? (isMember ? null : customerName) : invoice.customerName,
      serviceId: serviceId || invoice.serviceId,
      branchId: branchId || invoice.branchId,
      price: price ? parseFloat(price) : invoice.price,
      invoiceDate: invoiceDate || invoice.invoiceDate,
      invoiceTime: invoiceTime || invoice.invoiceTime,
      notes: notes !== undefined ? notes : invoice.notes,
      status: status || invoice.status,
    });

    // Fetch updated invoice with relations
    const updatedInvoice = await InbodyInvoice.findByPk(id, {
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
      message: "تم تحديث فاتورة InBody بنجاح",
      data: updatedInvoice,
    });
  } catch (error) {
    console.error("Error updating InBody invoice:", error);
    res.status(500).json({
      success: false,
      message: "Error updating InBody invoice",
      error: error.message,
    });
  }
};

// Delete InBody invoice (soft delete)
exports.deleteInbodyInvoice = async (req, res) => {
  try {
    const { id } = req.params;

    const invoice = await InbodyInvoice.findByPk(id);
    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: "فاتورة InBody غير موجودة",
      });
    }

    await invoice.update({ isActive: false });

    res.json({
      success: true,
      message: "تم حذف فاتورة InBody بنجاح",
    });
  } catch (error) {
    console.error("Error deleting InBody invoice:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting InBody invoice",
      error: error.message,
    });
  }
};

// Get InBody invoice statistics
exports.getInbodyInvoiceStatistics = async (req, res) => {
  try {
    const { startDate, endDate, branchId } = req.query;

    const where = { isActive: true };
    if (startDate && endDate) {
      where.invoiceDate = {
        [Op.between]: [startDate, endDate],
      };
    } else if (startDate) {
      where.invoiceDate = { [Op.gte]: startDate };
    } else if (endDate) {
      where.invoiceDate = { [Op.lte]: endDate };
    }
    if (branchId) {
      where.branchId = branchId;
    }

    const invoices = await InbodyInvoice.findAll({ where });

    const totalInvoices = invoices.length;
    const totalRevenue = invoices.reduce((sum, inv) => sum + parseFloat(inv.price || 0), 0);
    const memberInvoices = invoices.filter((inv) => inv.isMember).length;
    const nonMemberInvoices = invoices.filter((inv) => !inv.isMember).length;

    // This month statistics
    const thisMonthStart = new Date();
    thisMonthStart.setDate(1);
    thisMonthStart.setHours(0, 0, 0, 0);
    const thisMonthInvoices = invoices.filter(
      (inv) => new Date(inv.invoiceDate) >= thisMonthStart
    );
    const thisMonthRevenue = thisMonthInvoices.reduce(
      (sum, inv) => sum + parseFloat(inv.price || 0),
      0
    );
    const averageInvoice = totalInvoices > 0 ? totalRevenue / totalInvoices : 0;

    res.json({
      success: true,
      data: {
        totalInvoices,
        totalRevenue,
        memberInvoices,
        nonMemberInvoices,
        thisMonthInvoices: thisMonthInvoices.length,
        thisMonthRevenue,
        averageInvoice,
      },
    });
  } catch (error) {
    console.error("Error fetching InBody invoice statistics:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching InBody invoice statistics",
      error: error.message,
    });
  }
};

