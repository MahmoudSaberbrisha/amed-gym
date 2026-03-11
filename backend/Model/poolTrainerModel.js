const { DataTypes } = require("sequelize");
const sequelize = require("../Config/sequelize");

const PoolTrainer = sequelize.define("PoolTrainer", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: "users",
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
  specialization: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: "Array of specializations (e.g., ['freestyle', 'backstroke', 'butterfly'])",
  },
  certification: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: "Certification details",
  },
  experience: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: "Years of experience",
  },
  hourlyRate: {
    type: DataTypes.DECIMAL(8, 2),
    allowNull: true,
    comment: "Hourly rate for private sessions",
  },
  maxStudents: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: "Maximum students per session",
  },
  availability: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: "Weekly availability schedule",
  },
  bio: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  bioAr: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  rating: {
    type: DataTypes.DECIMAL(3, 2),
    defaultValue: 0,
    comment: "Average rating from students",
  },
  reviewCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  employmentType: {
    type: DataTypes.ENUM("full_time", "part_time", "contract", "freelance"),
    defaultValue: "full_time",
  },
  hireDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  terminationDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  salary: {
    type: DataTypes.DECIMAL(10, 2),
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
  tableName: "pool_trainers",
  timestamps: true,
  paranoid: true,
});

module.exports = PoolTrainer;
