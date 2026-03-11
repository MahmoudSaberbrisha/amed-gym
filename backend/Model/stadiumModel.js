const { DataTypes } = require('sequelize');
const sequelize = require('../Config/sequelize');

const Stadium = sequelize.define('Stadium', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  nameEn: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  code: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  type: {
    type: DataTypes.ENUM('football', 'multi-purpose', 'training'),
    allowNull: false,
    defaultValue: 'football',
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'maintenance'),
    allowNull: false,
    defaultValue: 'active',
  },
  capacity: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  area: {
    type: DataTypes.INTEGER,
    allowNull: false, // in square meters
  },
  location: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: {
      address: '',
      city: '',
      district: '',
      postalCode: '',
      coordinates: null,
    },
  },
  contact: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: {
      phone: '',
      email: '',
      manager: '',
      managerPhone: '',
    },
  },
  facilities: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: [],
  },
  dimensions: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: {
      length: 0,
      width: 0,
      grassType: '',
      drainage: false,
      lighting: false,
    },
  },
  operatingHours: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: {
      opening: '06:00',
      closing: '23:00',
      days: [],
    },
  },
  pricing: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: {
      hourlyRate: 0,
      dailyRate: 0,
      monthlyRate: 0,
      specialEventsRate: 0,
    },
  },
  images: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: [],
  },
  documents: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: {
      license: '',
      insurance: '',
      safetyCertificate: '',
    },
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
  tableName: 'stadiums',
  timestamps: true,
  paranoid: true, // soft deletes
});

module.exports = Stadium;
