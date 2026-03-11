const { SpaBooking, Member, Service, Branch } = require("../Model/index");
const { Op } = require("sequelize");
const catchAsync = require("../utils/catchAsync");

// Generate booking number
const generateBookingNumber = async () => {
  const count = await SpaBooking.count();
  const year = new Date().getFullYear();
  const number = String(count + 1).padStart(6, "0");
  return `SPA-BKG-${year}-${number}`;
};

// Get all spa bookings
exports.getAllSpaBookings = catchAsync(async (req, res) => {
  const { search, memberId, serviceId, branchId, status, startDate, endDate, paymentStatus } = req.query;

  const where = {};
  
  if (search) {
    where[Op.or] = [
      { bookingNumber: { [Op.like]: `%${search}%` } },
      { customerName: { [Op.like]: `%${search}%` } },
      { customerPhone: { [Op.like]: `%${search}%` } },
    ];
  }
  
  if (memberId) where.memberId = memberId;
  if (serviceId) where.serviceId = serviceId;
  if (branchId) where.branchId = branchId;
  if (status) where.status = status;
  if (paymentStatus) where.paymentStatus = paymentStatus;
  
  if (startDate || endDate) {
    where.bookingDate = {};
    if (startDate) where.bookingDate[Op.gte] = startDate;
    if (endDate) where.bookingDate[Op.lte] = endDate;
  }
  
  where.isActive = true;

  const bookings = await SpaBooking.findAll({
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
      },
      {
        model: Branch,
        as: "branch",
        attributes: ["id", "arabicName", "englishName"],
      },
    ],
    order: [["bookingDate", "DESC"], ["bookingTime", "DESC"]],
  });

  res.json({
    success: true,
    data: { bookings },
    count: bookings.length,
  });
});

// Get spa booking by ID
exports.getSpaBookingById = catchAsync(async (req, res) => {
  const { id } = req.params;
  
  const booking = await SpaBooking.findByPk(id, {
    include: [
      {
        model: Member,
        as: "member",
      },
      {
        model: Service,
        as: "service",
      },
      {
        model: Branch,
        as: "branch",
      },
    ],
  });

  if (!booking) {
    return res.status(404).json({
      success: false,
      message: "Spa booking not found",
    });
  }

  res.json({
    success: true,
    data: { booking },
  });
});

// Create spa booking
exports.createSpaBooking = catchAsync(async (req, res) => {
  const bookingData = { ...req.body };

  // Generate booking number if not provided
  if (!bookingData.bookingNumber) {
    bookingData.bookingNumber = await generateBookingNumber();
  }

  // Validate required fields
  if (!bookingData.customerName || !bookingData.customerPhone || !bookingData.serviceId || !bookingData.branchId || !bookingData.bookingDate || !bookingData.bookingTime) {
    return res.status(400).json({
      success: false,
      message: "Missing required fields: customerName, customerPhone, serviceId, branchId, bookingDate, and bookingTime are required",
    });
  }

  // Get service price if not provided
  if (!bookingData.price && bookingData.serviceId) {
    const service = await Service.findByPk(bookingData.serviceId);
    if (service) {
      bookingData.price = service.price;
      bookingData.duration = service.duration || bookingData.duration;
    }
  }

  const booking = await SpaBooking.create(bookingData);

  const bookingWithRelations = await SpaBooking.findByPk(booking.id, {
    include: [
      {
        model: Member,
        as: "member",
      },
      {
        model: Service,
        as: "service",
      },
      {
        model: Branch,
        as: "branch",
      },
    ],
  });

  res.status(201).json({
    success: true,
    message: "Spa booking created successfully",
    data: { booking: bookingWithRelations },
  });
});

// Update spa booking
exports.updateSpaBooking = catchAsync(async (req, res) => {
  const { id } = req.params;
  const bookingData = { ...req.body };

  const booking = await SpaBooking.findByPk(id);
  if (!booking) {
    return res.status(404).json({
      success: false,
      message: "Spa booking not found",
    });
  }

  // Update service price if service changed
  if (bookingData.serviceId && bookingData.serviceId !== booking.serviceId) {
    const service = await Service.findByPk(bookingData.serviceId);
    if (service) {
      bookingData.price = service.price;
      bookingData.duration = service.duration || bookingData.duration;
    }
  }

  await booking.update(bookingData);

  const bookingWithRelations = await SpaBooking.findByPk(id, {
    include: [
      {
        model: Member,
        as: "member",
      },
      {
        model: Service,
        as: "service",
      },
      {
        model: Branch,
        as: "branch",
      },
    ],
  });

  res.json({
    success: true,
    message: "Spa booking updated successfully",
    data: { booking: bookingWithRelations },
  });
});

// Delete spa booking
exports.deleteSpaBooking = catchAsync(async (req, res) => {
  const { id } = req.params;
  
  const booking = await SpaBooking.findByPk(id);
  if (!booking) {
    return res.status(404).json({
      success: false,
      message: "Spa booking not found",
    });
  }

  await booking.update({ isActive: false });

  res.json({
    success: true,
    message: "Spa booking deleted successfully",
  });
});

// Get spa booking statistics
exports.getSpaBookingStatistics = catchAsync(async (req, res) => {
  const { startDate, endDate } = req.query;
  
  const where = { isActive: true };
  
  if (startDate || endDate) {
    where.bookingDate = {};
    if (startDate) where.bookingDate[Op.gte] = startDate;
    if (endDate) where.bookingDate[Op.lte] = endDate;
  }

  const totalBookings = await SpaBooking.count({ where });
  const confirmedBookings = await SpaBooking.count({ 
    where: { ...where, status: "confirmed" } 
  });
  const completedBookings = await SpaBooking.count({ 
    where: { ...where, status: "completed" } 
  });
  const cancelledBookings = await SpaBooking.count({ 
    where: { ...where, status: "cancelled" } 
  });
  
  // Today's bookings
  const today = new Date().toISOString().split('T')[0];
  const todayBookings = await SpaBooking.count({ 
    where: { ...where, bookingDate: today } 
  });

  res.json({
    success: true,
    data: {
      totalBookings,
      confirmedBookings,
      completedBookings,
      cancelledBookings,
      todayBookings,
    },
  });
});

