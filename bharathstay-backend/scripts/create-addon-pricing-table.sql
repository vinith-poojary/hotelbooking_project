-- Create addon_pricing table to store custom addon prices per hotel
-- This allows each hotel to have different pricing for add-ons like meals, extra bed, etc.

CREATE TABLE IF NOT EXISTS addon_pricing (
  id VARCHAR(36) PRIMARY KEY,
  hotel_id VARCHAR(36) NOT NULL,
  addon_name VARCHAR(100) NOT NULL,
  addon_price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  billing_type ENUM('perStay', 'perNightPerGuest', 'perNightPerRoom') NOT NULL DEFAULT 'perStay',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_hotel_addon (hotel_id, addon_name),
  INDEX idx_hotel_id (hotel_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
