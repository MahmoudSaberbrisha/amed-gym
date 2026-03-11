const { DataTypes } = require('sequelize');
const sequelize = require('../Config/sequelize');

const SubscriptionCategory = sequelize.define('SubscriptionCategory', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [2, 255]
    }
  },
  parentId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'parent_id'
  },
  level: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    field: 'level'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  icon: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  color: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
    field: 'is_active'
  },
  sortOrder: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    field: 'sort_order'
  },
  createdBy: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'created_by'
  },
  updatedBy: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'updated_by'
  }
}, {
  tableName: 'subscription_categories',
  timestamps: true,
  paranoid: true, // Soft delete
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      fields: ['parent_id']
    },
    {
      fields: ['level']
    },
    {
      fields: ['is_active']
    },
    {
      fields: ['sort_order']
    }
  ]
});

// Hook to calculate level based on parent
SubscriptionCategory.beforeCreate(async (category) => {
  if (category.parentId) {
    try {
      const parent = await SubscriptionCategory.findByPk(category.parentId);
      if (parent) {
        category.level = parent.level + 1;
      } else {
        category.level = 0;
      }
    } catch (error) {
      console.error('Error in beforeCreate hook:', error);
      category.level = 0;
    }
  } else {
    category.level = 0;
  }
});

SubscriptionCategory.beforeUpdate(async (category) => {
  if (category.changed('parentId')) {
    if (category.parentId) {
      try {
        const parent = await SubscriptionCategory.findByPk(category.parentId);
        if (parent) {
          category.level = parent.level + 1;
        } else {
          category.level = 0;
        }
      } catch (error) {
        console.error('Error in beforeUpdate hook:', error);
        category.level = 0;
      }
    } else {
      category.level = 0;
    }
  }
});

module.exports = SubscriptionCategory;
