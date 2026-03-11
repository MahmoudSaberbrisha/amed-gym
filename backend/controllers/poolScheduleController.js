const PoolSchedule = require("../Model/poolScheduleModel");
const SwimmingPool = require("../Model/swimmingPoolModel");
const PoolTrainer = require("../Model/poolTrainerModel");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");
const { Op } = require("sequelize");

exports.getAllSchedules = catchAsync(async (req, res, next) => {
  const { poolId, trainerId, date, sessionType, status } = req.query;
  
  const whereClause = {};
  if (poolId) whereClause.poolId = poolId;
  if (trainerId) whereClause.trainerId = trainerId;
  if (date) whereClause.date = date;
  if (sessionType) whereClause.sessionType = sessionType;
  if (status) whereClause.status = status;

  const schedules = await PoolSchedule.findAll({
    where: whereClause,
    include: [
      {
        model: SwimmingPool,
        as: "pool",
        attributes: ["id", "name", "nameAr"],
      },
      {
        model: PoolTrainer,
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
    order: [["date", "ASC"], ["startTime", "ASC"]],
  });

  res.status(200).json({
    status: "success",
    results: schedules.length,
    data: {
      schedules,
    },
  });
});

exports.getSchedule = catchAsync(async (req, res, next) => {
  const schedule = await PoolSchedule.findByPk(req.params.id, {
    include: [
      {
        model: SwimmingPool,
        as: "pool",
      },
      {
        model: PoolTrainer,
        as: "trainer",
        include: [
          {
            model: require("../Model/userModel"),
            as: "user",
          },
        ],
      },
    ],
  });

  if (!schedule) {
    return next(new AppError("Schedule not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: {
      schedule,
    },
  });
});

exports.createSchedule = catchAsync(async (req, res, next) => {
  const scheduleData = {
    ...req.body,
    createdBy: req.user.id,
  };

  const schedule = await PoolSchedule.create(scheduleData);

  const createdSchedule = await PoolSchedule.findByPk(schedule.id, {
    include: [
      {
        model: SwimmingPool,
        as: "pool",
      },
      {
        model: PoolTrainer,
        as: "trainer",
        include: [
          {
            model: require("../Model/userModel"),
            as: "user",
          },
        ],
      },
    ],
  });

  res.status(201).json({
    status: "success",
    data: {
      schedule: createdSchedule,
    },
  });
});

exports.updateSchedule = catchAsync(async (req, res, next) => {
  const schedule = await PoolSchedule.findByPk(req.params.id);

  if (!schedule) {
    return next(new AppError("Schedule not found", 404));
  }

  const updateData = {
    ...req.body,
    updatedBy: req.user.id,
  };

  await schedule.update(updateData);

  const updatedSchedule = await PoolSchedule.findByPk(schedule.id, {
    include: [
      {
        model: SwimmingPool,
        as: "pool",
      },
      {
        model: PoolTrainer,
        as: "trainer",
        include: [
          {
            model: require("../Model/userModel"),
            as: "user",
          },
        ],
      },
    ],
  });

  res.status(200).json({
    status: "success",
    data: {
      schedule: updatedSchedule,
    },
  });
});

exports.deleteSchedule = catchAsync(async (req, res, next) => {
  const schedule = await PoolSchedule.findByPk(req.params.id);

  if (!schedule) {
    return next(new AppError("Schedule not found", 404));
  }

  await schedule.destroy();

  res.status(204).json({
    status: "success",
    data: null,
  });
});

exports.getWeeklySchedule = catchAsync(async (req, res, next) => {
  const { poolId, trainerId, startDate } = req.query;
  
  const start = startDate || new Date().toISOString().split('T')[0];
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  const endDate = end.toISOString().split('T')[0];

  const whereClause = {
    date: {
      [Op.between]: [start, endDate],
    },
  };

  if (poolId) whereClause.poolId = poolId;
  if (trainerId) whereClause.trainerId = trainerId;

  const schedules = await PoolSchedule.findAll({
    where: whereClause,
    include: [
      {
        model: SwimmingPool,
        as: "pool",
        attributes: ["id", "name", "nameAr"],
      },
      {
        model: PoolTrainer,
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
    order: [["date", "ASC"], ["startTime", "ASC"]],
  });

  res.status(200).json({
    status: "success",
    results: schedules.length,
    data: {
      schedules,
      period: {
        start,
        end: endDate,
      },
    },
  });
});

exports.getAvailableSlots = catchAsync(async (req, res, next) => {
  const { poolId, date, duration = 60 } = req.query;
  
  if (!poolId || !date) {
    return next(new AppError("Pool ID and date are required", 400));
  }

  const pool = await SwimmingPool.findByPk(poolId);
  if (!pool) {
    return next(new AppError("Pool not found", 404));
  }

  const schedules = await PoolSchedule.findAll({
    where: {
      poolId,
      date,
      status: ["scheduled", "ongoing"],
    },
    order: [["startTime", "ASC"]],
  });

  const openingTime = pool.openingTime;
  const closingTime = pool.closingTime;
  
  const availableSlots = [];
  let currentTime = openingTime;

  for (const schedule of schedules) {
    if (currentTime < schedule.startTime) {
      availableSlots.push({
        startTime: currentTime,
        endTime: schedule.startTime,
        available: true,
      });
    }
    currentTime = schedule.endTime;
  }

  if (currentTime < closingTime) {
    availableSlots.push({
      startTime: currentTime,
      endTime: closingTime,
      available: true,
    });
  }

  res.status(200).json({
    status: "success",
    data: {
      availableSlots,
      pool: {
        id: pool.id,
        name: pool.name,
        nameAr: pool.nameAr,
        openingTime: pool.openingTime,
        closingTime: pool.closingTime,
      },
    },
  });
});
