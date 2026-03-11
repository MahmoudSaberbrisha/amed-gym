-- Add categoryId and trainer commission fields to GymSubscriptions table
-- Migration: 2025-02-16_add_subscription_category_and_trainer_commission_fields.sql

-- Add categoryId field
ALTER TABLE GymSubscriptions 
ADD COLUMN categoryId INT NULL,
ADD CONSTRAINT fk_subscriptions_category 
FOREIGN KEY (categoryId) REFERENCES subscription_categories(id) ON DELETE SET NULL;

-- Add trainer commission type field
ALTER TABLE GymSubscriptions 
ADD COLUMN trainerCommissionType ENUM('percentage', 'amount') NULL DEFAULT 'percentage';

-- Add trainer commission value field
ALTER TABLE GymSubscriptions 
ADD COLUMN trainerCommissionValue DECIMAL(10, 2) NULL DEFAULT 0;

-- Add index for categoryId for better performance
CREATE INDEX idx_subscriptions_categoryId ON GymSubscriptions(categoryId);

-- Add index for trainer commission fields for better performance
CREATE INDEX idx_subscriptions_trainer_commission ON GymSubscriptions(trainerCommissionType, trainerCommissionValue);
