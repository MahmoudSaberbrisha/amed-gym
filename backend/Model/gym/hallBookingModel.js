const { DataTypes } = require("sequelize");
const sequelize = require("../../Config/sequelize");

const HallBooking = sequelize.define(
  "HallBooking",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    hallId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "Halls",
        key: "id",
      },
    },
    memberId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: "Members",
        key: "id",
      },
    },
    customerName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    bookingDate: {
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
    numberOfPeople: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    status: {
      type: DataTypes.ENUM("pending", "confirmed", "active", "completed", "cancelled"),
      allowNull: false,
      defaultValue: "pending",
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: "HallBookings",
    timestamps: true,
  }
);

// Associations are defined in Model/index.js

module.exports = HallBooking;

