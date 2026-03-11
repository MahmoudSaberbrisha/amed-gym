const PoolType = require("../Model/poolTypeModel");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");

exports.getAllPoolTypes = catchAsync(async (req, res, next) => {
  const { isActive } = req.query;
  
  const whereClause = {};
  if (isActive !== undefined) whereClause.isActive = isActive === "true";

  const poolTypes = await PoolType.findAll({
    where: whereClause,
    order: [["createdAt", "DESC"]],
  });

  res.status(200).json({
    status: "success",
    results: poolTypes.length,
    data: {
      poolTypes,
    },
  });
});

exports.getPoolType = catchAsync(async (req, res, next) => {
  const poolType = await PoolType.findByPk(req.params.id);

  if (!poolType) {
    return next(new AppError("Pool type not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: {
      poolType,
    },
  });
});

exports.createPoolType = catchAsync(async (req, res, next) => {
  const poolTypeData = {
    ...req.body,
    createdBy: req.user.id,
  };

  const poolType = await PoolType.create(poolTypeData);

  res.status(201).json({
    status: "success",
    data: {
      poolType,
    },
  });
});

exports.updatePoolType = catchAsync(async (req, res, next) => {
  const poolType = await PoolType.findByPk(req.params.id);

  if (!poolType) {
    return next(new AppError("Pool type not found", 404));
  }

  const updateData = {
    ...req.body,
    updatedBy: req.user.id,
  };

  await poolType.update(updateData);

  res.status(200).json({
    status: "success",
    data: {
      poolType,
    },
  });
});

exports.deletePoolType = catchAsync(async (req, res, next) => {
  const poolType = await PoolType.findByPk(req.params.id);

  if (!poolType) {
    return next(new AppError("Pool type not found", 404));
  }

  await poolType.destroy();

  res.status(204).json({
    status: "success",
    data: null,
  });
});
