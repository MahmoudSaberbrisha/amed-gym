const SwimmingPool = require("../Model/swimmingPoolModel");
const PoolType = require("../Model/poolTypeModel");
const Branch = require("../Model/branchesModel");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");

exports.getAllPools = catchAsync(async (req, res, next) => {
  const { branchId, status } = req.query;
  
  const whereClause = {};
  if (branchId) whereClause.branchId = branchId;
  if (status) whereClause.status = status;

  const pools = await SwimmingPool.findAll({
    where: whereClause,
    include: [
      {
        model: PoolType,
        as: "poolType",
        attributes: ["id", "name", "nameAr", "basePrice"],
      },
      {
        model: Branch,
        as: "branch",
        attributes: ["id", "name", "nameAr"],
      },
    ],
    order: [["createdAt", "DESC"]],
  });

  res.status(200).json({
    status: "success",
    results: pools.length,
    data: {
      pools,
    },
  });
});

exports.getPool = catchAsync(async (req, res, next) => {
  const pool = await SwimmingPool.findByPk(req.params.id, {
    include: [
      {
        model: PoolType,
        as: "poolType",
      },
      {
        model: Branch,
        as: "branch",
      },
    ],
  });

  if (!pool) {
    return next(new AppError("Pool not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: {
      pool,
    },
  });
});

exports.createPool = catchAsync(async (req, res, next) => {
  const poolData = {
    ...req.body,
    createdBy: req.user.id,
  };

  const pool = await SwimmingPool.create(poolData);

  const createdPool = await SwimmingPool.findByPk(pool.id, {
    include: [
      {
        model: PoolType,
        as: "poolType",
      },
      {
        model: Branch,
        as: "branch",
      },
    ],
  });

  res.status(201).json({
    status: "success",
    data: {
      pool: createdPool,
    },
  });
});

exports.updatePool = catchAsync(async (req, res, next) => {
  const pool = await SwimmingPool.findByPk(req.params.id);

  if (!pool) {
    return next(new AppError("Pool not found", 404));
  }

  const updateData = {
    ...req.body,
    updatedBy: req.user.id,
  };

  await pool.update(updateData);

  const updatedPool = await SwimmingPool.findByPk(pool.id, {
    include: [
      {
        model: PoolType,
        as: "poolType",
      },
      {
        model: Branch,
        as: "branch",
      },
    ],
  });

  res.status(200).json({
    status: "success",
    data: {
      pool: updatedPool,
    },
  });
});

exports.deletePool = catchAsync(async (req, res, next) => {
  const pool = await SwimmingPool.findByPk(req.params.id);

  if (!pool) {
    return next(new AppError("Pool not found", 404));
  }

  await pool.destroy();

  res.status(204).json({
    status: "success",
    data: null,
  });
});

exports.getPoolStats = catchAsync(async (req, res, next) => {
  const { branchId } = req.query;
  
  const whereClause = branchId ? { branchId } : {};

  const totalPools = await SwimmingPool.count({ where: whereClause });
  const activePools = await SwimmingPool.count({ 
    where: { ...whereClause, status: "active" } 
  });
  const maintenancePools = await SwimmingPool.count({ 
    where: { ...whereClause, status: "maintenance" } 
  });

  const pools = await SwimmingPool.findAll({
    where: whereClause,
    attributes: ["id", "name", "nameAr", "capacity", "status"],
  });

  res.status(200).json({
    status: "success",
    data: {
      totalPools,
      activePools,
      maintenancePools,
      pools,
    },
  });
});
