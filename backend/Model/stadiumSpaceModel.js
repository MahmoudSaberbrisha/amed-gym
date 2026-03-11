const { DataTypes } = require('sequelize');
const sequelize = require('../Config/sequelize');

const StadiumSpace = sequelize.define('StadiumSpace', {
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
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  type: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: {
      id: '',
      name: '',
      nameEn: '',
      category: '',
    },
  },
  area: {
    type: DataTypes.INTEGER,
    allowNull: false, // in square meters
  },
  capacity: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('available', 'occupied', 'maintenance', 'reserved'),
    allowNull: false,
    defaultValue: 'available',
  },
  equipment: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: [],
  },
  pricing: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: {
      hourlyRate: 0,
      dailyRate: 0,
    },
  },
  availability: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: [],
  },
  images: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: [],
  },
  description: {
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
  tableName: 'stadium_spaces',
  timestamps: true,
  paranoid: true, // soft deletes
});

module.exports = StadiumSpace;
