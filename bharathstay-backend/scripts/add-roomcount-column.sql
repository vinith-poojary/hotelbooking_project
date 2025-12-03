-- Add roomCount column to rooms table
ALTER TABLE rooms
  ADD COLUMN IF NOT EXISTS roomCount INT DEFAULT 10;

-- Note: roomCount tracks the number of available rooms for each room type
-- Default is 10 rooms per room type
