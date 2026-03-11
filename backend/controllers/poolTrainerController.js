const PoolTrainer = require("../Model/poolTrainerModel");
const SwimmingPool = require("../Model/swimmingPoolModel");
const User = require("../Model/userModel");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");

exports.getAllTrainers = catchAsync(async (req, res, next) => {
  const { poolId, isActive, employmentType } = req.query;
  
  const whereClause = {};
  if (poolId) whereClause.poolId = poolId;
  if (isActive !== undefined) whereClause.isActive = isActive === "true";
  if (employmentType) whereClause.employmentType = employmentType;

  const trainers = await PoolTrainer.findAll({
    where: whereClause,
    include: [
      {
        model: SwimmingPool,
        as: "pool",
        attributes: ["id", "name", "nameAr"],
      },
      {
        model: User,
        as: "user",
        attributes: ["id", "firstName", "lastName", "email", "phone"],
      },
    ],
    order: [["createdAt", "DESC"]],
  });

  res.status(200).json({
    status: "success",
    results: trainers.length,
    data: {
      trainers,
    },
  });
});

exports.getTrainer = catchAsync(async (req, res, next) => {
  const trainer = await PoolTrainer.findByPk(req.params.id, {
    include: [
      {
        model: SwimmingPool,
        as: "pool",
      },
      {
        model: User,
        as: "user",
      },
    ],
  });

  if (!trainer) {
    return next(new AppError("Trainer not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: {
      trainer,
    },
  });
});

exports.createTrainer = catchAsync(async (req, res, next) => {
  const trainerData = {
    ...req.body,
    createdBy: req.user.id,
  };

  const trainer = await PoolTrainer.create(trainerData);

  const createdTrainer = await PoolTrainer.findByPk(trainer.id, {
    include: [
      {
        model: SwimmingPool,
        as: "pool",
      },
      {
        model: User,
        as: "user",
      },
    ],
  });

  res.status(201).json({
    status: "success",
    data: {
      trainer: createdTrainer,
    },
  });
});

exports.updateTrainer = catchAsync(async (req, res, next) => {
  const trainer = await PoolTrainer.findByPk(req.params.id);

  if (!trainer) {
    return next(new AppError("Trainer not found", 404));
  }

  const updateData = {
    ...req.body,
    updatedBy: req.user.id,
  };

  await trainer.update(updateData);

  const updatedTrainer = await PoolTrainer.findByPk(trainer.id, {
    include: [
      {
        model: SwimmingPool,
        as: "pool",
      },
      {
        model: User,
        as: "user",
      },
    ],
  });

  res.status(200).json({
    status: "success",
    data: {
      trainer: updatedTrainer,
    },
  });
});

exports.deleteTrainer = catchAsync(async (req, res, next) => {
  const trainer = await PoolTrainer.findByPk(req.params.id);

  if (!trainer) {
    return next(new AppError("Trainer not found", 404));
  }

  await trainer.destroy();

  res.status(204).json({
    status: "success",
    data: null,
  });
});

exports.getTrainerSchedule = catchAsync(async (req, res, next) => {
  const trainer = await PoolTrainer.findByPk(req.params.id);
  
  if (!trainer) {
    return next(new AppError("Trainer not found", 404));
  }

  const { startDate, endDate } = req.query;
  
  const whereClause = { trainerId: req.params.id };
  if (startDate && endDate) {
    whereClause.date = {
      [require("sequelize").Op.between]: [startDate, endDate],
    };
  }

  const PoolSchedule = require("../Model/poolScheduleModel");
  const schedules = await PoolSchedule.findAll({
    where: whereClause,
    include: [
      {
        model: SwimmingPool,
        as: "pool",
        attributes: ["id", "name", "nameAr"],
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

exports.getTrainerStats = catchAsync(async (req, res, next) => {
  const { poolId } = req.query;
  
  let whereClause = {};
  if (poolId) whereClause.poolId = poolId;

  const totalTrainers = await PoolTrainer.count({ where: whereClause });
  const activeTrainers = await PoolTrainer.count({ 
    where: { ...whereClause, isActive: true } 
  });

  const avgRating = await PoolTrainer.findOne({
    where: whereClause,
    attributes: [
      [require("sequelize").fn("AVG", require("sequelize").col("rating")), "avgRating"],
    ],
    raw: true,
  });

  res.status(200).json({
    status: "success",
    data: {
      totalTrainers,
      activeTrainers,
      avgRating: parseFloat(avgRating?.avgRating || 0).toFixed(2),
    },
  });
});
