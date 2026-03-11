const { DataTypes } = require("sequelize");
const sequelize = require("../Config/sequelize");

const PoolType = sequelize.define("PoolType", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  nameAr: {
    type: DataTypes.STRING(100),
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
  basePrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
  },
  maxDuration: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: "Maximum duration in minutes",
  },
  ageRestriction: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: "Age restrictions {min: number, max: number}",
  },
  skillLevel: {
    type: DataTypes.ENUM("beginner", "intermediate", "advanced", "all"),
    defaultValue: "all",
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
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
  tableName: "pool_types",
  timestamps: true,
  paranoid: true,
});

module.exports = PoolType;
