const { DataTypes } = require('sequelize');
const sequelize = require('../Config/sequelize');

const StadiumCoach = sequelize.define('StadiumCoach', {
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
  coachId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'coaches',
      key: 'id',
    },
  },
  assignedDate: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive'),
    allowNull: false,
    defaultValue: 'active',
  },
  assignedBy: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id',
    },
  },
}, {
  tableName: 'stadium_coaches',
  timestamps: true,
  paranoid: true,
});

module.exports = StadiumCoach;
