const { DataTypes } = require('sequelize');
const sequelize = require('../Config/sequelize');

const StadiumBooking = sequelize.define('StadiumBooking', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  stadiumId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'stadiums',
      key: 'id',
    },
  },
  spaceId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'stadium_spaces',
      key: 'id',
    },
  },
  customerId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'customers',
      key: 'id',
    },
  },
  coachId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'coaches',
      key: 'id',
    },
  },
  type: {
    type: DataTypes.ENUM('training', 'match', 'event', 'maintenance'),
    allowNull: false,
    defaultValue: 'training',
  },
  status: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: {
      current: 'pending',
      reason: '',
      lastUpdated: DataTypes.NOW,
    },
  },
  schedule: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: {
      date: DataTypes.NOW,
      startTime: '',
      endTime: '',
      duration: 0, // in hours
    },
  },
  participants: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  pricing: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: {
      basePrice: 0,
      additionalFees: 0,
      discount: 0,
      totalPrice: 0,
    },
  },
  payment: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: {
      status: 'pending',
      method: 'cash',
      amount: 0,
    },
  },
  requirements: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: [],
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  branchId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'branches',
      key: 'id',
    },
  },
  createdBy: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id',
    },
  },
  updatedBy: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id',
    },
  },
}, {
  tableName: 'stadium_bookings',
  timestamps: true,
  paranoid: true, // soft deletes
});

module.exports = StadiumBooking;
