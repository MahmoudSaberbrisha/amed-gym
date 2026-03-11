const sequelize = require('../Config/sequelize');
const { validationResult } = require('express-validator');

// الحصول على جميع الفئات (شجرة هرمية)
exports.getAllCategories = async (req, res) => {
  try {
    const query = `
      WITH RECURSIVE category_hierarchy AS (
        -- Base case: الفئات الرئيسية
        SELECT 
          id,
          name,
          parent_id,
          level,
          description,
          icon,
          color,
          is_active,
          sort_order,
          created_at,
          updated_at,
          CAST(name AS CHAR(1000)) AS full_path,
          0 AS depth
        FROM subscription_categories
        WHERE parent_id IS NULL AND is_active = TRUE
        
        UNION ALL
        
        -- Recursive case: الفئات الفرعية
        SELECT 
          c.id,
          c.name,
          c.parent_id,
          c.level,
          c.description,
          c.icon,
          c.color,
          c.is_active,
          c.sort_order,
          c.created_at,
          c.updated_at,
          CONCAT(ch.full_path, ' > ', c.name) AS full_path,
          ch.depth + 1 AS depth
        FROM subscription_categories c
        INNER JOIN category_hierarchy ch ON c.parent_id = ch.id
        WHERE c.is_active = TRUE
      )
      SELECT 
        id,
        name,
        parent_id,
        level,
        description,
        icon,
        color,
        is_active,
        sort_order,
        created_at,
        updated_at,
        full_path,
        depth
      FROM category_hierarchy
      ORDER BY level, sort_order, name
    `;

    const [categories] = await sequelize.query(query);
    
    res.json({
      success: true,
      data: categories,
      message: 'تم جلب الفئات بنجاح'
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ أثناء جلب الفئات',
      error: error.message
    });
  }
};

// الحصول على فئات رئيسية فقط
exports.getRootCategories = async (req, res) => {
  try {
    const query = `
      SELECT 
        id, name, parent_id, level, description, icon, color, 
        is_active, sort_order, created_at, updated_at
      FROM subscription_categories
      WHERE parent_id IS NULL AND is_active = TRUE
      ORDER BY sort_order, name
    `;

    const [categories] = await sequelize.query(query);
    
    res.json({
      success: true,
      data: categories,
      message: 'تم جلب الفئات الرئيسية بنجاح'
    });
  } catch (error) {
    console.error('Error fetching root categories:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ أثناء جلب الفئات الرئيسية',
      error: error.message
    });
  }
};

// الحصول على الفئات الفرعية لفئة معينة
exports.getCategoryChildren = async (req, res) => {
  try {
    const { parentId } = req.params;
    
    const query = `
      SELECT 
        id, name, parent_id, level, description, icon, color,
        is_active, sort_order, created_at, updated_at
      FROM subscription_categories
      WHERE parent_id = ? AND is_active = TRUE
      ORDER BY sort_order, name
    `;

    const [categories] = await sequelize.query(query, { replacements: [parentId] });
    
    res.json({
      success: true,
      data: categories,
      message: 'تم جلب الفئات الفرعية بنجاح'
    });
  } catch (error) {
    console.error('Error fetching category children:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ أثناء جلب الفئات الفرعية',
      error: error.message
    });
  }
};

// الحصول على فئة محددة
exports.getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const query = `
      SELECT 
        id, name, parent_id, level, description, icon, color,
        is_active, sort_order, created_at, updated_at
      FROM subscription_categories
      WHERE id = ? AND is_active = TRUE
    `;

    const [categories] = await sequelize.query(query, { replacements: [id] });
    
    if (categories.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'الفئة غير موجودة'
      });
    }
    
    res.json({
      success: true,
      data: categories[0],
      message: 'تم جلب الفئة بنجاح'
    });
  } catch (error) {
    console.error('Error fetching category:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ أثناء جلب الفئة',
      error: error.message
    });
  }
};

// إنشاء فئة جديدة
exports.createCategory = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'خطأ في البيانات المدخلة',
        errors: errors.array()
      });
    }

    const { name, parentId, description, icon, color, sortOrder } = req.body;
    
    // حساب المستوى
    let level = 0;
    if (parentId) {
      const [parentResult] = await sequelize.query(
        'SELECT level FROM subscription_categories WHERE id = ?',
        { replacements: [parentId] }
      );
      
      if (parentResult.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'الفئة الأصل غير موجودة'
        });
      }
      
      level = parentResult[0].level + 1;
    }

    const query = `
      INSERT INTO subscription_categories 
      (name, parent_id, level, description, icon, color, sort_order, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `;

    const [result] = await sequelize.query(query, { 
      replacements: [name, parentId || null, level, description, icon, color, sortOrder] 
    });

    res.status(201).json({
      success: true,
      data: {
        id: result.insertId,
        name,
        parentId: parentId || null,
        level,
        description,
        icon,
        color,
        sortOrder: sortOrder || 0
      },
      message: 'تم إنشاء الفئة بنجاح'
    });
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ أثناء إنشاء الفئة',
      error: error.message
    });
  }
};

// تحديث فئة موجودة
exports.updateCategory = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'خطأ في البيانات المدخلة',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const { name, parentId, description, icon, color, sortOrder, isActive } = req.body;

    // التحقق من وجود الفئة
    const [existingCategory] = await sequelize.query(
      'SELECT id FROM subscription_categories WHERE id = ?',
      { replacements: [id] }
    );

    if (existingCategory.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'الفئة غير موجودة'
      });
    }

    // حساب المستوى الجديد إذا تم تغيير الأصل
    let level = 0;
    if (parentId) {
      const [parentResult] = await sequelize.query(
        'SELECT level FROM subscription_categories WHERE id = ?',
        { replacements: [parentId] }
      );
      
      if (parentResult.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'الفئة الأصل غير موجودة'
        });
      }
      
      level = parentResult[0].level + 1;
    }

    const query = `
      UPDATE subscription_categories 
      SET 
        name = ?, 
        parent_id = ?, 
        level = ?, 
        description = ?, 
        icon = ?, 
        color = ?, 
        sort_order = ?, 
        is_active = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;

    await sequelize.query(query, { replacements: [name, parentId || null, level, description, icon, color, sortOrder, isActive !== undefined ? isActive : true, id] });

    res.json({
      success: true,
      message: 'تم تحديث الفئة بنجاح'
    });
  } catch (error) {
    console.error('Error updating category:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ أثناء تحديث الفئة',
      error: error.message
    });
  }
};

// حذف فئة (تجميد - soft delete)
exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    // التحقق من وجود الفئة
    const [existingCategory] = await sequelize.query(
      'SELECT id FROM subscription_categories WHERE id = ?',
      { replacements: [id] }
    );

    if (existingCategory.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'الفئة غير موجودة'
      });
    }

    // التحقق من وجود فئات فرعية
    const [childrenCount] = await sequelize.query(
      'SELECT COUNT(*) as count FROM subscription_categories WHERE parent_id = ? AND is_active = TRUE',
      { replacements: [id] }
    );

    if (childrenCount[0].count > 0) {
      return res.status(400).json({
        success: false,
        message: 'لا يمكن حذف فئة تحتوي على فئات فرعية نشطة'
      });
    }

    // التحقق من وجود اشتراكات مرتبطة
    const [subscriptionsCount] = await sequelize.query(
      'SELECT COUNT(*) as count FROM subscription_types WHERE category_id = ?',
      { replacements: [id] }
    );

    if (subscriptionsCount[0].count > 0) {
      return res.status(400).json({
        success: false,
        message: 'لا يمكن حذف فئة مرتبطة باشتراكات'
      });
    }

    // تجميد الفئة (soft delete)
    await sequelize.query(
      'UPDATE subscription_categories SET is_active = FALSE, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      { replacements: [id] }
    );

    res.json({
      success: true,
      message: 'تم حذف الفئة بنجاح'
    });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ أثناء حذف الفئة',
      error: error.message
    });
  }
};

// الحصول على مسار فئة كامل
exports.getCategoryPath = async (req, res) => {
  try {
    const { id } = req.params;
    
    const query = `
      WITH RECURSIVE category_path AS (
        SELECT 
          id,
          name,
          parent_id,
          level,
          CAST(name AS CHAR(1000)) AS path
        FROM subscription_categories
        WHERE id = ? AND is_active = TRUE
        
        UNION ALL
        
        SELECT 
          c.id,
          c.name,
          c.parent_id,
          c.level,
          CONCAT(c.name, ' > ', cp.path) AS path
        FROM subscription_categories c
        INNER JOIN category_path cp ON c.id = cp.parent_id
        WHERE c.is_active = TRUE
      )
      SELECT path FROM category_path ORDER BY level DESC LIMIT 1
    `;

    const [result] = await sequelize.query(query, { replacements: [id] });
    
    if (result.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'الفئة غير موجودة'
      });
    }
    
    res.json({
      success: true,
      data: { path: result[0].path },
      message: 'تم جلب مسار الفئة بنجاح'
    });
  } catch (error) {
    console.error('Error fetching category path:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ أثناء جلب مسار الفئة',
      error: error.message
    });
  }
};

// الحصول على إحصائيات الفئات
exports.getCategoriesStats = async (req, res) => {
  try {
    const queries = await Promise.all([
      // إجمالي الفئات
      sequelize.query('SELECT COUNT(*) as total FROM subscription_categories WHERE is_active = TRUE'),
      
      // الفئات الرئيسية
      sequelize.query('SELECT COUNT(*) as root FROM subscription_categories WHERE parent_id IS NULL AND is_active = TRUE'),
      
      // الفئات الفرعية
      sequelize.query('SELECT COUNT(*) as children FROM subscription_categories WHERE parent_id IS NOT NULL AND is_active = TRUE'),
      
      // الفئات لكل مستوى
      sequelize.query('SELECT level, COUNT(*) as count FROM subscription_categories WHERE is_active = TRUE GROUP BY level ORDER BY level'),
      
      // عدد الاشتراكات لكل فئة
      sequelize.query(`
        SELECT 
          sc.name,
          sc.id,
          COUNT(st.id) as subscription_count
        FROM subscription_categories sc
        LEFT JOIN subscription_types st ON sc.id = st.category_id
        WHERE sc.is_active = TRUE
        GROUP BY sc.id, sc.name
        ORDER BY subscription_count DESC
      `)
    ]);

    const [totalResult, rootResult, childrenResult, levelResult, subscriptionsResult] = queries;
    
    const stats = {
      total: totalResult[0][0].total,
      root: rootResult[0][0].root,
      children: childrenResult[0][0].children,
      byLevel: levelResult[0],
      subscriptionsByCategory: subscriptionsResult[0]
    };
    
    res.json({
      success: true,
      data: stats,
      message: 'تم جلب إحصائيات الفئات بنجاح'
    });
  } catch (error) {
    console.error('Error fetching categories stats:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ أثناء جلب إحصائيات الفئات',
      error: error.message
    });
  }
};
