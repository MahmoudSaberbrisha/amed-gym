const { DataTypes } = require('sequelize');
const sequelize = require('../Config/sequelize');

const StadiumSubscription = sequelize.define('StadiumSubscription', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  customerId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'customers',
      key: 'id',
    },
  },
  stadiumId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'stadiums',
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
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: {
      id: '',
      name: '',
      nameEn: '',
      category: '',
      duration: '',
      includedServices: [],
      maxParticipants: 1,
      basePrice: 0,
    },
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
  duration: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: {
      startDate: DataTypes.NOW,
      endDate: DataTypes.NOW,
      totalSessions: 0,
      usedSessions: 0,
    },
  },
  pricing: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: {
      totalAmount: 0,
      paidAmount: 0,
      remainingAmount: 0,
      currency: 'SAR',
    },
  },
  schedule: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: [],
  },
  participants: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: [],
  },
  paymentMethod: {
    type: DataTypes.ENUM('cash', 'card', 'bank-transfer', 'online'),
    allowNull: false,
    defaultValue: 'cash',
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
  tableName: 'stadium_subscriptions',
  timestamps: true,
  paranoid: true, // soft deletes
});

module.exports = StadiumSubscription;
