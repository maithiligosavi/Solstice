-- ============================================================================
-- Migration 003: User Account Status (Active / Deactivated)
-- Safely adds is_active column to users without modifying existing records.
-- ============================================================================

USE `footwear_store`;

ALTER TABLE `users`
  ADD COLUMN `is_active` TINYINT(1) NOT NULL DEFAULT 1 AFTER `role`,
  ADD KEY `idx_users_active` (`is_active`);
