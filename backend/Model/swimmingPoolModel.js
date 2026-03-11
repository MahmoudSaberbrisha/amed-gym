const { DataTypes } = require("sequelize");
const sequelize = require("../Config/sequelize");

const SwimmingPool = sequelize.define("SwimmingPool", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(200),
    allowNull: false,
  },
  nameAr: {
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
  poolTypeId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: "pool_types",
      key: "id",
    },
  },
  branchId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: "branches",
      key: "id",
    },
  },
  capacity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: "Maximum number of people allowed",
  },
  area: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: "Area in square meters",
  },
  depth: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
    comment: "Depth in meters",
  },
  length: {
    type: DataTypes.DECIMAL(8, 2),
    allowNull: true,
    comment: "Length in meters",
  },
  width: {
    type: DataTypes.DECIMAL(8, 2),
    allowNull: true,
    comment: "Width in meters",
  },
  temperature: {
    type: DataTypes.DECIMAL(4, 1),
    allowNull: true,
    comment: "Water temperature in Celsius",
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  openingTime: {
    type: DataTypes.TIME,
    allowNull: false,
  },
  closingTime: {
    type: DataTypes.TIME,
    allowNull: false,
  },
  maintenanceDays: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: "Array of maintenance days (0-6, Sunday=0)",
  },
  facilities: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: "Array of available facilities",
  },
  rules: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: "Pool rules and regulations",
  },
  image: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM("active", "maintenance", "closed"),
    defaultValue: "active",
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
  tableName: "swimming_pools",
  timestamps: true,
  paranoid: true,
});

module.exports = SwimmingPool;
