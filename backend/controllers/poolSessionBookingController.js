const PoolSessionBooking = require("../Model/poolSessionBookingModel");
const PoolSchedule = require("../Model/poolScheduleModel");
const SwimmingPool = require("../Model/swimmingPoolModel");
const Member = require("../Model/gym/memberModel");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");
const { Op } = require("sequelize");

exports.getAllBookings = catchAsync(async (req, res, next) => {
  const { poolId, memberId, scheduleId, status, date } = req.query;
  
  const whereClause = {};
  if (poolId) whereClause.poolId = poolId;
  if (memberId) whereClause.memberId = memberId;
  if (scheduleId) whereClause.scheduleId = scheduleId;
  if (status) whereClause.status = status;
  if (date) whereClause.bookingDate = date;

  const bookings = await PoolSessionBooking.findAll({
    where: whereClause,
    include: [
      {
        model: PoolSchedule,
        as: "schedule",
        include: [
          {
            model: SwimmingPool,
            as: "pool",
            attributes: ["id", "name", "nameAr"],
          },
          {
            model: require("../Model/poolTrainerModel"),
            as: "trainer",
            include: [
              {
                model: require("../Model/userModel"),
                as: "user",
                attributes: ["id", "firstName", "lastName"],
              },
            ],
          },
        ],
      },
      {
        model: SwimmingPool,
        as: "pool",
        attributes: ["id", "name", "nameAr"],
      },
      {
        model: Member,
        as: "member",
        attributes: ["id", "firstName", "lastName", "phone"],
      },
    ],
    order: [["bookingDate", "DESC"], ["bookingTime", "DESC"]],
  });

  res.status(200).json({
    status: "success",
    results: bookings.length,
    data: {
      bookings,
    },
  });
});

exports.getBooking = catchAsync(async (req, res, next) => {
  const booking = await PoolSessionBooking.findByPk(req.params.id, {
    include: [
      {
        model: PoolSchedule,
        as: "schedule",
        include: [
          {
            model: SwimmingPool,
            as: "pool",
          },
          {
            model: require("../Model/poolTrainerModel"),
            as: "trainer",
            include: [
              {
                model: require("../Model/userModel"),
                as: "user",
              },
            ],
          },
        ],
      },
      {
        model: SwimmingPool,
        as: "pool",
      },
      {
        model: Member,
        as: "member",
      },
    ],
  });

  if (!booking) {
    return next(new AppError("Booking not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: {
      booking,
    },
  });
});

exports.createBooking = catchAsync(async (req, res, next) => {
  const bookingData = {
    ...req.body,
    createdBy: req.user.id,
  };

  if (req.body.scheduleId) {
    const schedule = await PoolSchedule.findByPk(req.body.scheduleId);
    if (!schedule) {
      return next(new AppError("Schedule not found", 404));
    }

    if (schedule.currentParticipants >= schedule.maxParticipants) {
      return next(new AppError("Session is fully booked", 400));
    }

    await schedule.increment("currentParticipants");
    
    bookingData.poolId = schedule.poolId;
    bookingData.bookingDate = schedule.date;
    bookingData.bookingTime = schedule.startTime;
    bookingData.duration = parseInt(schedule.endTime.split(":")[0]) * 60 + parseInt(schedule.endTime.split(":")[1]) - 
                          (parseInt(schedule.startTime.split(":")[0]) * 60 + parseInt(schedule.startTime.split(":")[1]));
  }

  const booking = await PoolSessionBooking.create(bookingData);

  const createdBooking = await PoolSessionBooking.findByPk(booking.id, {
    include: [
      {
        model: PoolSchedule,
        as: "schedule",
        include: [
          {
            model: SwimmingPool,
            as: "pool",
          },
          {
            model: require("../Model/poolTrainerModel"),
            as: "trainer",
            include: [
              {
                model: require("../Model/userModel"),
                as: "user",
              },
            ],
          },
        ],
      },
      {
        model: SwimmingPool,
        as: "pool",
      },
      {
        model: Member,
        as: "member",
      },
    ],
  });

  res.status(201).json({
    status: "success",
    data: {
      booking: createdBooking,
    },
  });
});

exports.updateBooking = catchAsync(async (req, res, next) => {
  const booking = await PoolSessionBooking.findByPk(req.params.id);

  if (!booking) {
    return next(new AppError("Booking not found", 404));
  }

  const updateData = {
    ...req.body,
    updatedBy: req.user.id,
  };

  await booking.update(updateData);

  const updatedBooking = await PoolSessionBooking.findByPk(booking.id, {
    include: [
      {
        model: PoolSchedule,
        as: "schedule",
        include: [
          {
            model: SwimmingPool,
            as: "pool",
          },
          {
            model: require("../Model/poolTrainerModel"),
            as: "trainer",
            include: [
              {
                model: require("../Model/userModel"),
                as: "user",
              },
            ],
          },
        ],
      },
      {
        model: SwimmingPool,
        as: "pool",
      },
      {
        model: Member,
        as: "member",
      },
    ],
  });

  res.status(200).json({
    status: "success",
    data: {
      booking: updatedBooking,
    },
  });
});

exports.deleteBooking = catchAsync(async (req, res, next) => {
  const booking = await PoolSessionBooking.findByPk(req.params.id);

  if (!booking) {
    return next(new AppError("Booking not found", 404));
  }

  if (booking.scheduleId) {
    const schedule = await PoolSchedule.findByPk(booking.scheduleId);
    if (schedule && schedule.currentParticipants > 0) {
      await schedule.decrement("currentParticipants");
    }
  }

  await booking.destroy();

  res.status(204).json({
    status: "success",
    data: null,
  });
});

exports.checkInBooking = catchAsync(async (req, res, next) => {
  const booking = await PoolSessionBooking.findByPk(req.params.id);

  if (!booking) {
    return next(new AppError("Booking not found", 404));
  }

  if (booking.status !== "booked" && booking.status !== "confirmed") {
    return next(new AppError("Booking cannot be checked in", 400));
  }

  const checkInTime = new Date().toTimeString().slice(0, 5);

  await booking.update({
    status: "checked_in",
    checkInTime,
    updatedBy: req.user.id,
  });

  const updatedBooking = await PoolSessionBooking.findByPk(booking.id, {
    include: [
      {
        model: PoolSchedule,
        as: "schedule",
        include: [
          {
            model: SwimmingPool,
            as: "pool",
          },
        ],
      },
      {
        model: Member,
        as: "member",
      },
    ],
  });

  res.status(200).json({
    status: "success",
    data: {
      booking: updatedBooking,
    },
  });
});

exports.checkOutBooking = catchAsync(async (req, res, next) => {
  const booking = await PoolSessionBooking.findByPk(req.params.id);

  if (!booking) {
    return next(new AppError("Booking not found", 404));
  }

  if (booking.status !== "checked_in") {
    return next(new AppError("Booking is not checked in", 400));
  }

  const checkOutTime = new Date().toTimeString().slice(0, 5);

  await booking.update({
    status: "completed",
    checkOutTime,
    updatedBy: req.user.id,
  });

  const updatedBooking = await PoolSessionBooking.findByPk(booking.id, {
    include: [
      {
        model: PoolSchedule,
        as: "schedule",
        include: [
          {
            model: SwimmingPool,
            as: "pool",
          },
        ],
      },
      {
        model: Member,
        as: "member",
      },
    ],
  });

  res.status(200).json({
    status: "success",
    data: {
      booking: updatedBooking,
    },
  });
});

exports.getBookingStats = catchAsync(async (req, res, next) => {
  const { poolId, date, startDate, endDate } = req.query;
  
  let whereClause = {};
  if (poolId) whereClause.poolId = poolId;
  
  if (date) {
    whereClause.bookingDate = date;
  } else if (startDate && endDate) {
    whereClause.bookingDate = {
      [Op.between]: [startDate, endDate],
    };
  }

  const totalBookings = await PoolSessionBooking.count({ where: whereClause });
  const completedBookings = await PoolSessionBooking.count({ 
    where: { ...whereClause, status: "completed" } 
  });
  const noShowBookings = await PoolSessionBooking.count({ 
    where: { ...whereClause, status: "no_show" } 
  });

  const totalRevenue = await PoolSessionBooking.sum("paidAmount", { where: whereClause }) || 0;

  res.status(200).json({
    status: "success",
    data: {
      totalBookings,
      completedBookings,
      noShowBookings,
      totalRevenue,
    },
  });
});
