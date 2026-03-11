-- Create subscription_categories table
-- Migration: 2025-02-24_create_subscription_categories_table.sql

CREATE TABLE subscription_categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  parent_id INT NULL,
  level INT NOT NULL DEFAULT 0,
  description TEXT NULL,
  icon VARCHAR(100) NULL,
  color VARCHAR(20) NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0,
  created_by INT NULL,
  updated_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,
  
  INDEX idx_parent_id (parent_id),
  INDEX idx_level (level),
  INDEX idx_is_active (is_active),
  INDEX idx_sort_order (sort_order),
  INDEX idx_created_at (created_at),
  INDEX idx_updated_at (updated_at),
  INDEX idx_deleted_at (deleted_at)
);

-- Insert default subscription categories
INSERT INTO subscription_categories (name, level, sort_order, is_active) VALUES
('Basic Memberships', 0, 1, TRUE),
('Premium Memberships', 0, 2, TRUE),
('VIP Memberships', 0, 3, TRUE),
('Special Offers', 0, 4, TRUE),
('Student Memberships', 0, 5, TRUE),
('Corporate Memberships', 0, 6, TRUE);
