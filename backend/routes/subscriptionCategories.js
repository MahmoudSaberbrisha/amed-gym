const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const subscriptionCategoriesController = require('../controllers/subscriptionCategoriesController');
const protect = require('../middlewares/protectionMiddleware');
const restrictionMiddleware = require('../middlewares/restrictionMiddleware');



// قواعد التحقق للبيانات
const createCategoryValidation = [
  body('name')
    .notEmpty()
    .withMessage('اسم الفئة مطلوب')
    .isLength({ min: 2, max: 255 })
    .withMessage('اسم الفئة يجب أن يكون بين 2 و 255 حرف'),
  body('parentId')
    .optional()
    .custom((value) => {
      if (value === null || value === undefined || value === '') {
        return true; // Allow null/undefined for root categories
      }
      const num = Number(value);
      if (!Number.isInteger(num) || num < 1) {
        throw new Error('معرف الفئة الأصل يجب أن يكون رقم صحيح موجب');
      }
      return true;
    }),
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('الوصف يجب ألا يتجاوز 1000 حرف'),
  body('icon')
    .optional()
    .isLength({ max: 100 })
    .withMessage('اسم الأيقونة يجب ألا يتجاوز 100 حرف'),
  body('color')
    .optional()
    .matches(/^#[0-9A-Fa-f]{6}$/)
    .withMessage('اللون يجب أن يكون بصيغة hex صحيحة'),
  body('sortOrder')
    .optional()
    .isInt({ min: 0 })
    .withMessage('ترتيب الفرز يجب أن يكون رقم صحيح غير سالب')
];

const updateCategoryValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('معرف الفئة يجب أن يكون رقم صحيح موجب'),
  body('name')
    .optional()
    .notEmpty()
    .withMessage('اسم الفئة لا يمكن أن يكون فارغا')
    .isLength({ min: 2, max: 255 })
    .withMessage('اسم الفئة يجب أن يكون بين 2 و 255 حرف'),
  body('parentId')
    .optional()
    .custom((value) => {
      if (value === null || value === undefined || value === '') {
        return true; // Allow null/undefined for root categories
      }
      const num = Number(value);
      if (!Number.isInteger(num) || num < 1) {
        throw new Error('معرف الفئة الأصل يجب أن يكون رقم صحيح موجب');
      }
      return true;
    }),
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('الوصف يجب ألا يتجاوز 1000 حرف'),
  body('icon')
    .optional()
    .isLength({ max: 100 })
    .withMessage('اسم الأيقونة يجب ألا يتجاوز 100 حرف'),
  body('color')
    .optional()
    .matches(/^#[0-9A-Fa-f]{6}$/)
    .withMessage('اللون يجب أن يكون بصيغة hex صحيحة'),
  body('sortOrder')
    .optional()
    .isInt({ min: 0 })
    .withMessage('ترتيب الفرز يجب أن يكون رقم صحيح غير سالب'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('حالة التفعيل يجب أن تكون قيمة منطقية')
];

const idValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('معرف الفئة يجب أن يكون رقم صحيح موجب')
];

// Routes

// GET /api/subscription-categories - الحصول على جميع الفئات (شجرة هرمية)
router.get('/', 
  protect, // Re-enabled authentication
  // restrictionMiddleware("admin", "manager"), // Temporarily commented for testing
  subscriptionCategoriesController.getAllCategories
);

// GET /api/subscription-categories/root - الحصول على الفئات الرئيسية فقط
router.get('/root', 
  protect, // Add authentication middleware
  // restrictionMiddleware("admin", "manager"), // Temporarily commented for testing
  subscriptionCategoriesController.getRootCategories
);

// GET /api/subscription-categories/stats - الحصول على إحصائيات الفئات
router.get('/stats', 
  protect, // Add authentication middleware
  // restrictionMiddleware("admin", "manager"), // Temporarily commented for testing
  subscriptionCategoriesController.getCategoriesStats
);

// GET /api/subscription-categories/:id - الحصول على فئة محددة
router.get('/:id', 
  protect, // Add authentication middleware
  // restrictionMiddleware("admin", "manager"), // Temporarily commented for testing
  idValidation,
  subscriptionCategoriesController.getCategoryById
);

// GET /api/subscription-categories/:id/children - الحصول على الفئات الفرعية
router.get('/:id/children', 
  protect, // Add authentication middleware
  // restrictionMiddleware("admin", "manager"), // Temporarily commented for testing
  idValidation,
  subscriptionCategoriesController.getCategoryChildren
);

// GET /api/subscription-categories/:id/path - الحصول على مسار فئة كامل
router.get('/:id/path', 
  protect, // Add authentication middleware
  // restrictionMiddleware("admin", "manager"), // Temporarily commented for testing
  idValidation,
  subscriptionCategoriesController.getCategoryPath
);

// POST /api/subscription-categories - إنشاء فئة جديدة
router.post('/', 
  protect, // Re-enabled authentication
  // restrictionMiddleware("admin", "manager"), // Temporarily commented for testing
  createCategoryValidation,
  subscriptionCategoriesController.createCategory
);

// PUT /api/subscription-categories/:id - تحديث فئة موجودة
router.put('/:id', 
  protect, // Add authentication middleware
  // restrictionMiddleware("admin", "manager"), // Temporarily commented for testing
  updateCategoryValidation,
  subscriptionCategoriesController.updateCategory
);

// DELETE /api/subscription-categories/:id - حذف فئة
router.delete('/:id', 
  protect, // Add authentication middleware
  // restrictionMiddleware("admin", "manager"), // Temporarily commented for testing
  idValidation,
  subscriptionCategoriesController.deleteCategory
);

module.exports = router;
