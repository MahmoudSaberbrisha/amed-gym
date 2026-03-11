const { DataTypes } = require("sequelize");
const sequelize = require("../../Config/sequelize");

const Hall = sequelize.define(
  "Hall",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    hallNumber: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    capacity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    branchId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "Branches",
        key: "id",
      },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM("available", "maintenance", "unavailable"),
      allowNull: false,
      defaultValue: "available",
    },
  },
  {
    tableName: "Halls",
    timestamps: true,
  }
);

// Associations are defined in Model/index.js

module.exports = Hall;

