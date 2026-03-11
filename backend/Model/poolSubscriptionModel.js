const { DataTypes } = require("sequelize");
const sequelize = require("../Config/sequelize");

const PoolSubscription = sequelize.define("PoolSubscription", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  memberId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: "members",
      key: "id",
    },
  },
  poolId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: "swimming_pools",
      key: "id",
    },
  },
  subscriptionType: {
    type: DataTypes.ENUM("monthly", "quarterly", "yearly", "session", "package"),
    allowNull: false,
  },
  sessionsCount: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: "Number of sessions for package subscriptions",
  },
  sessionsUsed: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: "Number of sessions used",
  },
  startDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  endDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  paidAmount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  remainingAmount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  paymentMethod: {
    type: DataTypes.ENUM("cash", "card", "bank_transfer", "online"),
    allowNull: true,
  },
  paymentStatus: {
    type: DataTypes.ENUM("pending", "partial", "paid", "refunded"),
    defaultValue: "pending",
  },
  status: {
    type: DataTypes.ENUM("active", "expired", "suspended", "cancelled"),
    defaultValue: "active",
  },
  autoRenew: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  medicalCertificate: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: "Medical certificate provided",
  },
  emergencyContact: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: "Emergency contact information",
  },
  createdBy: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: "users",
      key: "id",
    },
  },
  updatedBy: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: "users",
      key: "id",
    },
  },
}, {
  tableName: "pool_subscriptions",
  timestamps: true,
  paranoid: true,
});

module.exports = PoolSubscription;
