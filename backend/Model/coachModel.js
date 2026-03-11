const { DataTypes } = require('sequelize');
const sequelize = require('../Config/sequelize');

const Coach = sequelize.define('Coach', {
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
  nationalId: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isEmail: true,
    },
  },
  specialization: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: {
      id: '',
      name: '',
      nameEn: '',
      category: '',
    },
  },
  experience: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0, // in years
  },
  certifications: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: [],
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'on-leave'),
    allowNull: false,
    defaultValue: 'active',
  },
  rating: {
    type: DataTypes.DECIMAL(3, 2),
    allowNull: false,
    defaultValue: 0.0,
    validate: {
      min: 0,
      max: 5,
    },
  },
  hourlyRate: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.0,
  },
  availability: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: [],
  },
  assignedStadiums: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: [], // array of stadium IDs
  },
  bio: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  image: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  joinDate: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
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
  tableName: 'coaches',
  timestamps: true,
  paranoid: true, // soft deletes
});

module.exports = Coach;
