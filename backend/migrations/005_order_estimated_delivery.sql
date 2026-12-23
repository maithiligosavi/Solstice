-- Migration 005: Persist estimated delivery dates for orders
ALTER TABLE `orders`
  ADD COLUMN `estimated_delivery_date` DATE NULL DEFAULT NULL
  AFTER `order_status`;

UPDATE `orders`
SET `estimated_delivery_date` = DATE_ADD(DATE(created_at), INTERVAL 7 DAY)
WHERE `estimated_delivery_date` IS NULL;
