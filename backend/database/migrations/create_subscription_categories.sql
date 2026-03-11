-- إنشاء جدول فئات الاشتراكات الهرمية
CREATE TABLE IF NOT EXISTS subscription_categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    parent_id INT NULL,
    level INT NOT NULL DEFAULT 0,
    description TEXT NULL,
    icon VARCHAR(100) NULL,
    color VARCHAR(20) NULL,
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign key constraint for hierarchical structure
    FOREIGN KEY (parent_id) REFERENCES subscription_categories(id) ON DELETE CASCADE
);

-- إضافة فهرس للبحث السريع
CREATE INDEX idx_subscription_categories_parent_id ON subscription_categories(parent_id);
CREATE INDEX idx_subscription_categories_level ON subscription_categories(level);
CREATE INDEX idx_subscription_categories_active ON subscription_categories(is_active);

-- إنشاء جدول ربط الاشتراكات بالفئات
CREATE TABLE IF NOT EXISTS subscription_category_relations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    subscription_type_id INT NOT NULL,
    category_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign keys
    FOREIGN KEY (subscription_type_id) REFERENCES subscription_types(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES subscription_categories(id) ON DELETE CASCADE,
    
    -- Ensure unique relation
    UNIQUE KEY unique_subscription_category (subscription_type_id, category_id)
);

-- إضافة فهرس للبحث السريع
CREATE INDEX idx_subscription_category_relations_subscription_id ON subscription_category_relations(subscription_type_id);
CREATE INDEX idx_subscription_category_relations_category_id ON subscription_category_relations(category_id);

-- إدخال بيانات تجريبية للفئات
INSERT INTO subscription_categories (name, parent_id, level, description, icon, color, sort_order) VALUES
-- الفئات الرئيسية
('اشتراكات أساسية', NULL, 0, 'الاشتراكات الأساسية للنادي', 'folder', '#3B82F6', 1),
('اشتراكات مميزة', NULL, 0, 'اشتراكات VIP والخدمات المميزة', 'star', '#F59E0B', 2),
('اشتراكات طلابية', NULL, 0, 'اشتراكات خاصة بالطلاب والمدارس', 'graduation-cap', '#10B981', 3),

-- الفئات الفرعية للاشتراكات الأساسية
('اشتراكات فردية', 1, 1, 'اشتراكات للأفراد', 'user', '#6366F1', 1),
('اشتراكات عائلية', 1, 1, 'اشتراكات للعائلات', 'users', '#8B5CF6', 2),
('اشتراكات كبار السن', 1, 1, 'اشتراكات مخفضة لكبار السن', 'heart', '#EF4444', 3),

-- الفئات الفرعية للاشتراكات المميزة
('اشتراكات VIP', 2, 1, 'اشتراكات VIP مع خدمات خاصة', 'crown', '#F59E0B', 1),
('اشتراكات أعمال', 2, 1, 'اشتراكات للشركات والجهات التجارية', 'briefcase', '#F97316', 2),
('اشتراكات رجال الأعمال', 2, 1, 'اشتراكات خاصة لرجال الأعمال', 'tie', '#84CC16', 3),

-- الفئات الفرعية للاشتراكات الطلابية
('اشتراكات مدارس', 3, 1, 'اشتراكات جماعية للمدارس', 'school', '#06B6D4', 1),
('اشتراكات جامعات', 3, 1, 'اشتراكات للطلاب الجامعيين', 'university', '#0EA5E9', 2),
('اشتراكات رياضية', 3, 1, 'اشتراكات للفرق الرياضية', 'trophy', '#14B8A6', 3);

-- تحديث جدول أنواع الاشتراكات لإضافة حقل الفئة
ALTER TABLE subscription_types 
ADD COLUMN IF NOT EXISTS category_id INT NULL,
ADD FOREIGN KEY (category_id) REFERENCES subscription_categories(id) ON DELETE SET NULL;

-- إضافة فهرس للحقل الجديد
CREATE INDEX idx_subscription_types_category_id ON subscription_types(category_id);

-- إنشاء عرض (View) لعرض شجرة الفئات الكاملة
CREATE OR REPLACE VIEW category_tree AS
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
        CAST(name AS CHAR(1000)) AS full_path,
        0 AS depth
    FROM subscription_categories
    WHERE parent_id IS NULL
    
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
        CONCAT(ch.full_path, ' > ', c.name) AS full_path,
        ch.depth + 1 AS depth
    FROM subscription_categories c
    INNER JOIN category_hierarchy ch ON c.parent_id = ch.id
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
    full_path,
    depth
FROM category_hierarchy
ORDER BY level, sort_order, name;

-- إنشاء إجراء (Procedure) للحصول على الفئات الفرعية
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS GetCategoryChildren(IN parent_id INT)
BEGIN
    SELECT 
        id,
        name,
        parent_id,
        level,
        description,
        icon,
        color,
        is_active,
        sort_order
    FROM subscription_categories
    WHERE (parent_id = @parent_id OR (@parent_id IS NULL AND parent_id IS NULL))
    AND is_active = TRUE
    ORDER BY sort_order, name;
END //
DELIMITER ;

-- إنشاء إجراء (Procedure) للحصول على مسار الفئة
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS GetCategoryPath(IN category_id INT)
BEGIN
    WITH RECURSIVE category_path AS (
        SELECT 
            id,
            name,
            parent_id,
            level,
            CAST(name AS CHAR(1000)) AS path
        FROM subscription_categories
        WHERE id = category_id
        
        UNION ALL
        
        SELECT 
            c.id,
            c.name,
            c.parent_id,
            c.level,
            CONCAT(c.name, ' > ', cp.path) AS path
        FROM subscription_categories c
        INNER JOIN category_path cp ON c.id = cp.parent_id
        WHERE c.parent_id IS NOT NULL
    )
    SELECT path FROM category_path ORDER BY level DESC LIMIT 1;
END //
DELIMITER ;

-- إنشاء مشغل (Trigger) لتحديث الوقت عند التعديل
DELIMITER //
CREATE TRIGGER IF NOT EXISTS update_subscription_categories_timestamp
BEFORE UPDATE ON subscription_categories
FOR EACH ROW
BEGIN
    SET NEW.updated_at = CURRENT_TIMESTAMP;
END //
DELIMITER ;
