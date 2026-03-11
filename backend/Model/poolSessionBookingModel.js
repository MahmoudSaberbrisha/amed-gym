const { DataTypes } = require("sequelize");
const sequelize = require("../Config/sequelize");

const PoolSessionBooking = sequelize.define("PoolSessionBooking", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  scheduleId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: "pool_schedules",
      key: "id",
    },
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
  bookingDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  bookingTime: {
    type: DataTypes.TIME,
    allowNull: false,
  },
  duration: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: "Duration in minutes",
  },
  price: {
    type: DataTypes.DECIMAL(8, 2),
    allowNull: false,
  },
  paidAmount: {
    type: DataTypes.DECIMAL(8, 2),
    defaultValue: 0,
  },
  paymentMethod: {
    type: DataTypes.ENUM("cash", "card", "bank_transfer", "online", "subscription"),
    allowNull: true,
  },
  paymentStatus: {
    type: DataTypes.ENUM("pending", "paid", "refunded", "cancelled"),
    defaultValue: "pending",
  },
  status: {
    type: DataTypes.ENUM("booked", "confirmed", "checked_in", "completed", "no_show", "cancelled"),
    defaultValue: "booked",
  },
  checkInTime: {
    type: DataTypes.TIME,
    allowNull: true,
  },
  checkOutTime: {
    type: DataTypes.TIME,
    allowNull: true,
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  cancellationReason: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  cancellationTime: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  refundAmount: {
    type: DataTypes.DECIMAL(8, 2),
    allowNull: true,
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
  tableName: "pool_session_bookings",
  timestamps: true,
  paranoid: true,
});

module.exports = PoolSessionBooking;
