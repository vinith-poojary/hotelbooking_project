-- Add amenities column to hotels table (JSON stored as TEXT)
ALTER TABLE hotels
  ADD COLUMN IF NOT EXISTS amenities TEXT DEFAULT NULL;

-- Note: stores JSON array of amenity strings, e.g. ["WiFi","Pool"]
