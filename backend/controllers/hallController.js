const { Hall, HallBooking, Branch, Member } = require("../Model/index");
const { Op } = require("sequelize");
const catchAsync = require("../utils/catchAsync");

// Get all halls
exports.getAllHalls = catchAsync(async (req, res) => {
  const { branchId, name, hallNumber, status } = req.query;
  
  const where = {};
  if (branchId) {
    where.branchId = branchId;
  }
  if (name) {
    where.name = { [Op.like]: `%${name}%` };
  }
  if (hallNumber) {
    where.hallNumber = { [Op.like]: `%${hallNumber}%` };
  }
  if (status) {
    where.status = status;
  }

  const halls = await Hall.findAll({
    where,
    include: [
      { model: Branch, as: "branch", attributes: ["id", "arabicName", "englishName"] },
    ],
    order: [["hallNumber", "ASC"]],
  });

  res.json({
    success: true,
    data: halls,
    count: halls.length,
  });
});

// Get hall by ID
exports.getHallById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const hall = await Hall.findByPk(id, {
    include: [
      { model: Branch, as: "branch" },
    ],
  });

  if (!hall) {
    return res.status(404).json({
      success: false,
      message: "Hall not found",
    });
  }

  res.json({
    success: true,
    data: hall,
  });
});

// Create hall
exports.createHall = catchAsync(async (req, res) => {
  const { name, hallNumber, capacity, branchId, description, status } = req.body;

  if (!name || !hallNumber || !capacity || !branchId) {
    return res.status(400).json({
      success: false,
      message: "Name, hall number, capacity, and branch ID are required",
    });
  }

  // Check if hall number already exists in the same branch
  const existingHall = await Hall.findOne({
    where: {
      hallNumber,
      branchId,
    },
  });

  if (existingHall) {
    return res.status(400).json({
      success: false,
      message: "Hall number already exists in this branch",
    });
  }

  const hall = await Hall.create({
    name,
    hallNumber,
    capacity: parseInt(capacity),
    branchId,
    description: description || null,
    status: status || "available",
  });
  
  const hallWithRelations = await Hall.findByPk(hall.id, {
    include: [
      { model: Branch, as: "branch" },
    ],
  });

  res.status(201).json({
    success: true,
    message: "Hall created successfully",
    data: hallWithRelations,
  });
});

// Update hall
exports.updateHall = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { name, hallNumber, capacity, description, status } = req.body;
  
  const hall = await Hall.findByPk(id);
  
  if (!hall) {
    return res.status(404).json({
      success: false,
      message: "Hall not found",
    });
  }

  // Check if hall number already exists in the same branch (if changed)
  if (hallNumber && hallNumber !== hall.hallNumber) {
    const existingHall = await Hall.findOne({
      where: {
        hallNumber,
        branchId: hall.branchId,
        id: { [Op.ne]: id },
      },
    });

    if (existingHall) {
      return res.status(400).json({
        success: false,
        message: "Hall number already exists in this branch",
      });
    }
  }

  await hall.update({
    name: name || hall.name,
    hallNumber: hallNumber || hall.hallNumber,
    capacity: capacity ? parseInt(capacity) : hall.capacity,
    description: description !== undefined ? description : hall.description,
    status: status || hall.status,
  });
  
  const hallWithRelations = await Hall.findByPk(id, {
    include: [
      { model: Branch, as: "branch" },
    ],
  });

  res.json({
    success: true,
    message: "Hall updated successfully",
    data: hallWithRelations,
  });
});

// Delete hall
exports.deleteHall = catchAsync(async (req, res) => {
  const { id } = req.params;
  const hall = await Hall.findByPk(id);
  
  if (!hall) {
    return res.status(404).json({
      success: false,
      message: "Hall not found",
    });
  }

  // Check if hall has active bookings
  const activeBookings = await HallBooking.count({
    where: {
      hallId: id,
      status: { [Op.in]: ["pending", "confirmed", "active"] },
    },
  });

  if (activeBookings > 0) {
    return res.status(400).json({
      success: false,
      message: "Cannot delete hall with active bookings",
    });
  }

  await hall.destroy();

  res.json({
    success: true,
    message: "Hall deleted successfully",
  });
});

// Get hall statistics
exports.getHallStatistics = catchAsync(async (req, res) => {
  const { branchId } = req.query;
  
  const where = {};
  if (branchId) {
    where.branchId = branchId;
  }

  const totalHalls = await Hall.count({ where });
  const availableHalls = await Hall.count({ where: { ...where, status: "available" } });
  const maintenanceHalls = await Hall.count({ where: { ...where, status: "maintenance" } });
  const unavailableHalls = await Hall.count({ where: { ...where, status: "unavailable" } });
  
  const totalCapacity = await Hall.sum("capacity", { where });
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = today.toISOString().split('T')[0];
  
  const todayBookings = await HallBooking.count({
    where: {
      bookingDate: todayStr,
      status: { [Op.in]: ["pending", "confirmed", "active"] },
    },
    include: branchId ? [{ model: Hall, as: "hall", where: { branchId } }] : [],
  });

  res.json({
    success: true,
    data: {
      totalHalls,
      availableHalls,
      maintenanceHalls,
      unavailableHalls,
      totalCapacity: totalCapacity || 0,
      todayBookings,
    },
  });
});

// Hall Booking Controllers

// Get all hall bookings
exports.getAllHallBookings = catchAsync(async (req, res) => {
  const { branchId, hallId, memberId, startDate, endDate, status, bookingDate } = req.query;
  
  const where = {};
  
  if (hallId) {
    where.hallId = hallId;
  }
  if (memberId) {
    where.memberId = memberId;
  }
  if (status) {
    where.status = status;
  }
  if (bookingDate) {
    where.bookingDate = bookingDate;
  }
  if (startDate && endDate) {
    where.bookingDate = {
      [Op.between]: [startDate, endDate],
    };
  } else if (startDate) {
    where.bookingDate = {
      [Op.gte]: startDate,
    };
  } else if (endDate) {
    where.bookingDate = {
      [Op.lte]: endDate,
    };
  }

  const include = [
    { model: Hall, as: "hall", include: branchId ? [{ model: Branch, as: "branch", where: { id: branchId } }] : [{ model: Branch, as: "branch" }] },
  ];

  if (memberId) {
    include.push({ model: Member, as: "member" });
  } else {
    include.push({ model: Member, as: "member", required: false });
  }

  const bookings = await HallBooking.findAll({
    where,
    include,
    order: [["bookingDate", "ASC"], ["startTime", "ASC"]],
  });

  res.json({
    success: true,
    data: bookings,
    count: bookings.length,
  });
});

// Get hall booking by ID
exports.getHallBookingById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const booking = await HallBooking.findByPk(id, {
    include: [
      { model: Hall, as: "hall", include: [{ model: Branch, as: "branch" }] },
      { model: Member, as: "member" },
    ],
  });

  if (!booking) {
    return res.status(404).json({
      success: false,
      message: "Hall booking not found",
    });
  }

  res.json({
    success: true,
    data: booking,
  });
});

// Create hall booking
exports.createHallBooking = catchAsync(async (req, res) => {
  const { hallId, memberId, customerName, bookingDate, startTime, endTime, numberOfPeople, notes, status } = req.body;

  if (!hallId || !bookingDate || !startTime || !endTime) {
    return res.status(400).json({
      success: false,
      message: "Hall ID, booking date, start time, and end time are required",
    });
  }

  if (!memberId && !customerName) {
    return res.status(400).json({
      success: false,
      message: "Either member ID or customer name is required",
    });
  }

  // Check if hall exists
  const hall = await Hall.findByPk(hallId);
  if (!hall) {
    return res.status(404).json({
      success: false,
      message: "Hall not found",
    });
  }

  // Check capacity
  const peopleCount = parseInt(numberOfPeople) || 1;
  if (peopleCount > hall.capacity) {
    return res.status(400).json({
      success: false,
      message: `Number of people (${peopleCount}) exceeds hall capacity (${hall.capacity})`,
    });
  }

  // Check for overlapping bookings
  const overlappingBooking = await HallBooking.findOne({
    where: {
      hallId,
      bookingDate,
      status: { [Op.in]: ["pending", "confirmed", "active"] },
      [Op.or]: [
        {
          startTime: { [Op.between]: [startTime, endTime] },
        },
        {
          endTime: { [Op.between]: [startTime, endTime] },
        },
        {
          [Op.and]: [
            { startTime: { [Op.lte]: startTime } },
            { endTime: { [Op.gte]: endTime } },
          ],
        },
      ],
    },
  });

  if (overlappingBooking) {
    return res.status(400).json({
      success: false,
      message: "Hall is already booked for this time slot",
    });
  }

  const booking = await HallBooking.create({
    hallId,
    memberId: memberId || null,
    customerName: customerName || null,
    bookingDate,
    startTime,
    endTime,
    numberOfPeople: peopleCount,
    notes: notes || null,
    status: status || "pending",
  });
  
  const bookingWithRelations = await HallBooking.findByPk(booking.id, {
    include: [
      { model: Hall, as: "hall", include: [{ model: Branch, as: "branch" }] },
      { model: Member, as: "member" },
    ],
  });

  res.status(201).json({
    success: true,
    message: "Hall booking created successfully",
    data: bookingWithRelations,
  });
});

// Update hall booking
exports.updateHallBooking = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { hallId, memberId, customerName, bookingDate, startTime, endTime, numberOfPeople, notes, status } = req.body;
  
  const booking = await HallBooking.findByPk(id);
  
  if (!booking) {
    return res.status(404).json({
      success: false,
      message: "Hall booking not found",
    });
  }

  // If hall or time changed, check for conflicts
  if (hallId || bookingDate || startTime || endTime) {
    const checkHallId = hallId || booking.hallId;
    const checkDate = bookingDate || booking.bookingDate;
    const checkStartTime = startTime || booking.startTime;
    const checkEndTime = endTime || booking.endTime;

    // Check capacity if hall changed
    if (hallId && hallId !== booking.hallId) {
      const hall = await Hall.findByPk(hallId);
      if (!hall) {
        return res.status(404).json({
          success: false,
          message: "Hall not found",
        });
      }
      const peopleCount = parseInt(numberOfPeople) || booking.numberOfPeople;
      if (peopleCount > hall.capacity) {
        return res.status(400).json({
          success: false,
          message: `Number of people (${peopleCount}) exceeds hall capacity (${hall.capacity})`,
        });
      }
    }

    // Check for overlapping bookings (excluding current booking)
    const overlappingBooking = await HallBooking.findOne({
      where: {
        hallId: checkHallId,
        bookingDate: checkDate,
        status: { [Op.in]: ["pending", "confirmed", "active"] },
        id: { [Op.ne]: id },
        [Op.or]: [
          {
            startTime: { [Op.between]: [checkStartTime, checkEndTime] },
          },
          {
            endTime: { [Op.between]: [checkStartTime, checkEndTime] },
          },
          {
            [Op.and]: [
              { startTime: { [Op.lte]: checkStartTime } },
              { endTime: { [Op.gte]: checkEndTime } },
            ],
          },
        ],
      },
    });

    if (overlappingBooking) {
      return res.status(400).json({
        success: false,
        message: "Hall is already booked for this time slot",
      });
    }
  }

  await booking.update({
    hallId: hallId || booking.hallId,
    memberId: memberId !== undefined ? (memberId || null) : booking.memberId,
    customerName: customerName !== undefined ? (customerName || null) : booking.customerName,
    bookingDate: bookingDate || booking.bookingDate,
    startTime: startTime || booking.startTime,
    endTime: endTime || booking.endTime,
    numberOfPeople: numberOfPeople ? parseInt(numberOfPeople) : booking.numberOfPeople,
    notes: notes !== undefined ? notes : booking.notes,
    status: status || booking.status,
  });
  
  const bookingWithRelations = await HallBooking.findByPk(id, {
    include: [
      { model: Hall, as: "hall", include: [{ model: Branch, as: "branch" }] },
      { model: Member, as: "member" },
    ],
  });

  res.json({
    success: true,
    message: "Hall booking updated successfully",
    data: bookingWithRelations,
  });
});

// Delete hall booking
exports.deleteHallBooking = catchAsync(async (req, res) => {
  const { id } = req.params;
  const booking = await HallBooking.findByPk(id);
  
  if (!booking) {
    return res.status(404).json({
      success: false,
      message: "Hall booking not found",
    });
  }

  await booking.destroy();

  res.json({
    success: true,
    message: "Hall booking deleted successfully",
  });
});

// Get hall booking statistics
exports.getHallBookingStatistics = catchAsync(async (req, res) => {
  const { branchId, startDate, endDate } = req.query;
  
  const where = {};
  
  if (startDate && endDate) {
    where.bookingDate = {
      [Op.between]: [startDate, endDate],
    };
  } else if (startDate) {
    where.bookingDate = {
      [Op.gte]: startDate,
    };
  } else if (endDate) {
    where.bookingDate = {
      [Op.lte]: endDate,
    };
  }

  const include = [];
  if (branchId) {
    include.push({
      model: Hall,
      as: "hall",
      where: { branchId },
      include: [{ model: Branch, as: "branch" }],
    });
  } else {
    include.push({
      model: Hall,
      as: "hall",
      include: [{ model: Branch, as: "branch" }],
    });
  }

  const totalBookings = await HallBooking.count({ where, include });
  const confirmedBookings = await HallBooking.count({ where: { ...where, status: "confirmed" }, include });
  const activeBookings = await HallBooking.count({ where: { ...where, status: "active" }, include });
  const completedBookings = await HallBooking.count({ where: { ...where, status: "completed" }, include });
  const cancelledBookings = await HallBooking.count({ where: { ...where, status: "cancelled" }, include });

  res.json({
    success: true,
    data: {
      totalBookings,
      confirmedBookings,
      activeBookings,
      completedBookings,
      cancelledBookings,
    },
  });
});

