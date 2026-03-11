const { DataTypes } = require("sequelize");
const sequelize = require("../Config/sequelize");

const PoolSchedule = sequelize.define("PoolSchedule", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  poolId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: "swimming_pools",
      key: "id",
    },
  },
  trainerId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: "pool_trainers",
      key: "id",
    },
  },
  title: {
    type: DataTypes.STRING(200),
    allowNull: false,
  },
  titleAr: {
    type: DataTypes.STRING(200),
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  descriptionAr: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  sessionType: {
    type: DataTypes.ENUM("class", "private", "competition", "maintenance", "training"),
    allowNull: false,
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  startTime: {
    type: DataTypes.TIME,
    allowNull: false,
  },
  endTime: {
    type: DataTypes.TIME,
    allowNull: false,
  },
  maxParticipants: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
  },
  currentParticipants: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  price: {
    type: DataTypes.DECIMAL(8, 2),
    allowNull: true,
    comment: "Price per participant for paid sessions",
  },
  isRecurring: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  recurringPattern: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: "Recurring pattern details",
  },
  recurringEndDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  skillLevel: {
    type: DataTypes.ENUM("beginner", "intermediate", "advanced", "all"),
    defaultValue: "all",
  },
  ageGroup: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: "Age group restrictions",
  },
  equipment: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: "Required equipment",
  },
  status: {
    type: DataTypes.ENUM("scheduled", "ongoing", "completed", "cancelled"),
    defaultValue: "scheduled",
  },
  notes: {
    type: DataTypes.TEXT,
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
  tableName: "pool_schedules",
  timestamps: true,
  paranoid: true,
});

module.exports = PoolSchedule;
