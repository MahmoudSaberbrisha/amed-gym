const Stadium = require('../Model/stadiumModel');
const Coach = require('../Model/coachModel');
const StadiumSubscription = require('../Model/stadiumSubscriptionModel');
const StadiumSpace = require('../Model/stadiumSpaceModel');
const StadiumBooking = require('../Model/stadiumBookingModel');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');
const { Op } = require('sequelize');

// Stadium Controllers
exports.getAllStadiums = catchAsync(async (req, res, next) => {
  const {
    page = 1,
    limit = 10,
    search,
    status,
    type,
    sortBy = 'createdAt',
    sortOrder = 'DESC'
  } = req.query;

  const offset = (page - 1) * limit;
  const whereClause = {};

  if (search) {
    whereClause[Op.or] = [
      { name: { [Op.like]: `%${search}%` } },
      { nameEn: { [Op.like]: `%${search}%` } },
      { code: { [Op.like]: `%${search}%` } }
    ];
  }

  if (status) {
    whereClause.status = status;
  }

  if (type) {
    whereClause.type = type;
  }

  const { count, rows: stadiums } = await Stadium.findAndCountAll({
    where: whereClause,
    limit: parseInt(limit),
    offset: parseInt(offset),
    order: [[sortBy, sortOrder.toUpperCase()]],
    include: [
      {
        model: Coach,
        as: 'assignedCoaches',
        through: { attributes: [] }
      }
    ]
  });

  const totalPages = Math.ceil(count / limit);

  res.status(200).json({
    status: 'success',
    data: {
      stadiums,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalCount: count,
        limit: parseInt(limit)
      }
    }
  });
});

exports.getStadium = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const stadium = await Stadium.findByPk(id, {
    include: [
      {
        model: Coach,
        as: 'assignedCoaches',
        through: { attributes: [] }
      },
      {
        model: StadiumSpace,
        as: 'spaces'
      }
    ]
  });

  if (!stadium) {
    return next(new AppError('الملعب غير موجود', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      stadium
    }
  });
});

exports.createStadium = catchAsync(async (req, res, next) => {
  const stadiumData = {
    ...req.body,
    createdBy: req.user?.id || null
  };

  const stadium = await Stadium.create(stadiumData);

  res.status(201).json({
    status: 'success',
    data: {
      stadium
    }
  });
});

exports.updateStadium = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const updateData = {
    ...req.body,
    updatedBy: req.user?.id || null
  };

  const stadium = await Stadium.findByPk(id);

  if (!stadium) {
    return next(new AppError('الملعب غير موجود', 404));
  }

  await stadium.update(updateData);

  res.status(200).json({
    status: 'success',
    data: {
      stadium
    }
  });
});

exports.deleteStadium = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const stadium = await Stadium.findByPk(id);

  if (!stadium) {
    return next(new AppError('الملعب غير موجود', 404));
  }

  await stadium.destroy(); // soft delete

  res.status(204).json({
    status: 'success',
    data: null
  });
});

// Coach Controllers
exports.getAllCoaches = catchAsync(async (req, res, next) => {
  const {
    page = 1,
    limit = 10,
    search,
    status,
    specialization,
    sortBy = 'createdAt',
    sortOrder = 'DESC'
  } = req.query;

  const offset = (page - 1) * limit;
  const whereClause = {};

  if (search) {
    whereClause[Op.or] = [
      { name: { [Op.like]: `%${search}%` } },
      { nameEn: { [Op.like]: `%${search}%` } },
      { phone: { [Op.like]: `%${search}%` } },
      { email: { [Op.like]: `%${search}%` } }
    ];
  }

  if (status) {
    whereClause.status = status;
  }

  if (specialization) {
    whereClause['$specialization.category$'] = specialization;
  }

  const { count, rows: coaches } = await Coach.findAndCountAll({
    where: whereClause,
    limit: parseInt(limit),
    offset: parseInt(offset),
    order: [[sortBy, sortOrder.toUpperCase()]],
    include: [
      {
        model: Stadium,
        as: 'assignedStadiums',
        through: { attributes: [] }
      }
    ]
  });

  const totalPages = Math.ceil(count / limit);

  res.status(200).json({
    status: 'success',
    data: {
      coaches,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalCount: count,
        limit: parseInt(limit)
      }
    }
  });
});

exports.getCoach = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const coach = await Coach.findByPk(id, {
    include: [
      {
        model: Stadium,
        as: 'assignedStadiums',
        through: { attributes: [] }
      }
    ]
  });

  if (!coach) {
    return next(new AppError('المدرب غير موجود', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      coach
    }
  });
});

exports.createCoach = catchAsync(async (req, res, next) => {
  const coachData = {
    ...req.body,
    createdBy: req.user?.id || null
  };

  const coach = await Coach.create(coachData);

  res.status(201).json({
    status: 'success',
    data: {
      coach
    }
  });
});

exports.updateCoach = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const updateData = {
    ...req.body,
    updatedBy: req.user?.id || null
  };

  const coach = await Coach.findByPk(id);

  if (!coach) {
    return next(new AppError('المدرب غير موجود', 404));
  }

  await coach.update(updateData);

  res.status(200).json({
    status: 'success',
    data: {
      coach
    }
  });
});

exports.deleteCoach = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const coach = await Coach.findByPk(id);

  if (!coach) {
    return next(new AppError('المدرب غير موجود', 404));
  }

  await coach.destroy(); // soft delete

  res.status(204).json({
    status: 'success',
    data: null
  });
});

// Subscription Controllers
exports.getAllSubscriptions = catchAsync(async (req, res, next) => {
  const {
    page = 1,
    limit = 10,
    search,
    status,
    type,
    customerId,
    stadiumId,
    sortBy = 'createdAt',
    sortOrder = 'DESC'
  } = req.query;

  const offset = (page - 1) * limit;
  const whereClause = {};

  if (search) {
    whereClause[Op.or] = [
      { customerId: { [Op.like]: `%${search}%` } },
      { stadiumId: { [Op.like]: `%${search}%` } }
    ];
  }

  if (status) {
    whereClause['$status.current$'] = status;
  }

  if (type) {
    whereClause['$type.category$'] = type;
  }

  if (customerId) {
    whereClause.customerId = customerId;
  }

  if (stadiumId) {
    whereClause.stadiumId = stadiumId;
  }

  const { count, rows: subscriptions } = await StadiumSubscription.findAndCountAll({
    where: whereClause,
    limit: parseInt(limit),
    offset: parseInt(offset),
    order: [[sortBy, sortOrder.toUpperCase()]],
    include: [
      {
        model: Stadium,
        as: 'stadium'
      },
      {
        model: Coach,
        as: 'coach'
      }
    ]
  });

  const totalPages = Math.ceil(count / limit);

  res.status(200).json({
    status: 'success',
    data: {
      subscriptions,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalCount: count,
        limit: parseInt(limit)
      }
    }
  });
});

exports.getSubscription = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const subscription = await StadiumSubscription.findByPk(id, {
    include: [
      {
        model: Stadium,
        as: 'stadium'
      },
      {
        model: Coach,
        as: 'coach'
      }
    ]
  });

  if (!subscription) {
    return next(new AppError('الاشتراك غير موجود', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      subscription
    }
  });
});

exports.createSubscription = catchAsync(async (req, res, next) => {
  const subscriptionData = {
    ...req.body,
    createdBy: req.user?.id || null
  };

  const subscription = await StadiumSubscription.create(subscriptionData);

  res.status(201).json({
    status: 'success',
    data: {
      subscription
    }
  });
});

exports.updateSubscription = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const updateData = {
    ...req.body,
    updatedBy: req.user?.id || null
  };

  const subscription = await StadiumSubscription.findByPk(id);

  if (!subscription) {
    return next(new AppError('الاشتراك غير موجود', 404));
  }

  await subscription.update(updateData);

  res.status(200).json({
    status: 'success',
    data: {
      subscription
    }
  });
});

exports.deleteSubscription = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const subscription = await StadiumSubscription.findByPk(id);

  if (!subscription) {
    return next(new AppError('الاشتراك غير موجود', 404));
  }

  await subscription.destroy(); // soft delete

  res.status(204).json({
    status: 'success',
    data: null
  });
});

// Availability Check
exports.checkAvailability = catchAsync(async (req, res, next) => {
  const { stadiumId, date, startTime, endTime } = req.query;

  if (!stadiumId || !date || !startTime || !endTime) {
    return next(new AppError('جميع الحقول مطلوبة للتحقق من التوفر', 400));
  }

  const bookings = await StadiumBooking.findAll({
    where: {
      stadiumId,
      'schedule.date': date,
      [Op.or]: [
        {
          'schedule.startTime': { [Op.lt]: endTime },
          'schedule.endTime': { [Op.gt]: startTime }
        }
      ],
      'status.current': 'confirmed'
    }
  });

  const isAvailable = bookings.length === 0;

  res.status(200).json({
    status: 'success',
    data: {
      isAvailable,
      bookings: bookings.map(booking => ({
        id: booking.id,
        startTime: booking.schedule.startTime,
        endTime: booking.schedule.endTime,
        type: booking.type
      }))
    }
  });
});

// Stadium Statistics
exports.getStadiumStats = catchAsync(async (req, res, next) => {
  const { period = 'month', stadiumId } = req.query;

  const whereClause = {};
  if (stadiumId) {
    whereClause.stadiumId = stadiumId;
  }

  // Calculate date range based on period
  const now = new Date();
  let startDate;
  
  switch (period) {
    case 'day':
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      break;
    case 'week':
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case 'month':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case 'year':
      startDate = new Date(now.getFullYear(), 0, 1);
      break;
    default:
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
  }

  const [
    totalStadiums,
    activeStadiums,
    totalCoaches,
    activeCoaches,
    totalSubscriptions,
    activeSubscriptions,
    totalBookings,
    confirmedBookings,
    totalRevenue
  ] = await Promise.all([
    Stadium.count({ where: whereClause }),
    Stadium.count({ where: { ...whereClause, status: 'active' } }),
    Coach.count(),
    Coach.count({ where: { status: 'active' } }),
    StadiumSubscription.count({ where: { createdAt: { [Op.gte]: startDate } } }),
    StadiumSubscription.count({ where: { 'status.current': 'active', createdAt: { [Op.gte]: startDate } } }),
    StadiumBooking.count({ where: { createdAt: { [Op.gte]: startDate } } }),
    StadiumBooking.count({ where: { 'status.current': 'confirmed', createdAt: { [Op.gte]: startDate } } }),
    StadiumBooking.sum('pricing.totalPrice', { where: { 'status.current': 'confirmed', createdAt: { [Op.gte]: startDate } } })
  ]);

  res.status(200).json({
    status: 'success',
    data: {
      stats: {
        stadiums: {
          total: totalStadiums,
          active: activeStadiums
        },
        coaches: {
          total: totalCoaches,
          active: activeCoaches
        },
        subscriptions: {
          total: totalSubscriptions,
          active: activeSubscriptions
        },
        bookings: {
          total: totalBookings,
          confirmed: confirmedBookings
        },
        revenue: totalRevenue || 0
      },
      period,
      dateRange: {
        startDate,
        endDate: now
      }
    }
  });
});
