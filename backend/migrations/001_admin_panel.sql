-- ============================================================================
-- Migration 001: Admin Panel Support
-- Safely adds role to users, status to enquiries, and admin_audit_logs table.
-- Preserves all existing users and enquiries without data loss.
-- ============================================================================

USE `footwear_store`;

-- 1. Add `role` column to `users` (defaults existing and new users to 'customer')
ALTER TABLE `users`
  ADD COLUMN `role` ENUM('customer', 'admin') NOT NULL DEFAULT 'customer' AFTER `phone`,
  ADD KEY `idx_users_role` (`role`);

-- 2. Add `status` column to `enquiries` (defaults existing and new enquiries to 'New')
ALTER TABLE `enquiries`
  ADD COLUMN `status` ENUM('New', 'In Progress', 'Resolved') NOT NULL DEFAULT 'New' AFTER `message`,
  ADD KEY `idx_enquiries_status` (`status`);

-- 3. Create `admin_audit_logs` table for recording administrative actions
CREATE TABLE IF NOT EXISTS `admin_audit_logs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `admin_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `action` VARCHAR(80) NOT NULL,
  `target_type` VARCHAR(40) NOT NULL,
  `target_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `details` JSON NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_audit_admin_id` (`admin_id`),
  KEY `idx_audit_created_at` (`created_at`),
  CONSTRAINT `fk_audit_admin_id`
    FOREIGN KEY (`admin_id`) REFERENCES `users` (`id`)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
