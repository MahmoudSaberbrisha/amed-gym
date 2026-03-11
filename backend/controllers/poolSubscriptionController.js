const PoolSubscription = require("../Model/poolSubscriptionModel");
const SwimmingPool = require("../Model/swimmingPoolModel");
const Member = require("../Model/gym/memberModel");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");

exports.getAllSubscriptions = catchAsync(async (req, res, next) => {
  const { poolId, memberId, status, subscriptionType } = req.query;
  
  const whereClause = {};
  if (poolId) whereClause.poolId = poolId;
  if (memberId) whereClause.memberId = memberId;
  if (status) whereClause.status = status;
  if (subscriptionType) whereClause.subscriptionType = subscriptionType;

  const subscriptions = await PoolSubscription.findAll({
    where: whereClause,
    include: [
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
    order: [["createdAt", "DESC"]],
  });

  res.status(200).json({
    status: "success",
    results: subscriptions.length,
    data: {
      subscriptions,
    },
  });
});

exports.getSubscription = catchAsync(async (req, res, next) => {
  const subscription = await PoolSubscription.findByPk(req.params.id, {
    include: [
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

  if (!subscription) {
    return next(new AppError("Subscription not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: {
      subscription,
    },
  });
});

exports.createSubscription = catchAsync(async (req, res, next) => {
  const subscriptionData = {
    ...req.body,
    createdBy: req.user.id,
    remainingAmount: req.body.price - (req.body.paidAmount || 0),
  };

  const subscription = await PoolSubscription.create(subscriptionData);

  const createdSubscription = await PoolSubscription.findByPk(subscription.id, {
    include: [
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
      subscription: createdSubscription,
    },
  });
});

exports.updateSubscription = catchAsync(async (req, res, next) => {
  const subscription = await PoolSubscription.findByPk(req.params.id);

  if (!subscription) {
    return next(new AppError("Subscription not found", 404));
  }

  const updateData = {
    ...req.body,
    updatedBy: req.user.id,
  };

  if (req.body.paidAmount !== undefined) {
    updateData.remainingAmount = subscription.price - req.body.paidAmount;
  }

  await subscription.update(updateData);

  const updatedSubscription = await PoolSubscription.findByPk(subscription.id, {
    include: [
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
      subscription: updatedSubscription,
    },
  });
});

exports.deleteSubscription = catchAsync(async (req, res, next) => {
  const subscription = await PoolSubscription.findByPk(req.params.id);

  if (!subscription) {
    return next(new AppError("Subscription not found", 404));
  }

  await subscription.destroy();

  res.status(204).json({
    status: "success",
    data: null,
  });
});

exports.getSubscriptionStats = catchAsync(async (req, res, next) => {
  const { poolId, branchId } = req.query;
  
  let whereClause = {};
  if (poolId) whereClause.poolId = poolId;

  if (branchId) {
    const pools = await SwimmingPool.findAll({
      where: { branchId },
      attributes: ["id"],
    });
    const poolIds = pools.map(p => p.id);
    whereClause.poolId = { [require("sequelize").Op.in]: poolIds };
  }

  const totalSubscriptions = await PoolSubscription.count({ where: whereClause });
  const activeSubscriptions = await PoolSubscription.count({ 
    where: { ...whereClause, status: "active" } 
  });
  const expiredSubscriptions = await PoolSubscription.count({ 
    where: { ...whereClause, status: "expired" } 
  });

  const totalRevenue = await PoolSubscription.sum("paidAmount", { where: whereClause }) || 0;

  res.status(200).json({
    status: "success",
    data: {
      totalSubscriptions,
      activeSubscriptions,
      expiredSubscriptions,
      totalRevenue,
    },
  });
});
