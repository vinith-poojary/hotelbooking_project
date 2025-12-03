-- Import hotels from frontend data into database
-- Run this script to populate the hotels and rooms tables

-- First, clear existing data (if any)
DELETE FROM rooms;
DELETE FROM hotels;

-- Insert hotels
INSERT INTO hotels (id, name, city, state, address, description, rating, images, createdAt) VALUES
('taj-mumbai', 'The Taj Mahal Palace', 'Mumbai', 'Maharashtra', 'Apollo Bandar, Colaba, Mumbai, Maharashtra 400001', 'Iconic luxury hotel overlooking the Arabian Sea in the heart of Mumbai, blending heritage with world-class service.', 4.8, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/63235e89-f5bf-48b1-8c87-e8df35d21d27.jpg", "https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/3715bfce-726d-4cae-82c5-aa4e19f2a28f.jpg", "https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/97133c11-0b74-4b82-b0eb-ab63a55d1f62.jpg"]', NOW()),

('oberoi-udaivilas', 'The Oberoi Udaivilas', 'Udaipur', 'Rajasthan', 'Haridasji Ki Magri, Udaipur, Rajasthan 313001', 'Palatial hotel on the banks of Lake Pichola with lush gardens, tranquil courtyards, and exquisite architecture.', 4.9, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/c70c745a-26de-451d-81b2-cc9769664542.jpg", "https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/84eee361-c0ed-4e53-905c-3cd9eaf6ad4b.jpg", "https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/98147b71-a5d2-40a1-894b-4333d713bb30.jpg"]', NOW()),

('kumarakom-lake', 'Kumarakom Lake Resort', 'Kumarakom', 'Kerala', 'Kumarakom North, Kottayam, Kerala 686563', 'Backwater retreat with traditional Kerala architecture, serene canals, and Ayurvedic wellness.', 4.7, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/1f98f867-c0e7-4f81-a863-6e6dcf5a470b.jpg", "https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/3efa3df1-23d9-4c55-ae81-9e65d87bd749.jpg", "https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/40c3bf4a-028c-4a79-b12e-73613f9423e6.jpg"]', NOW()),

('w-goa', 'W Goa', 'Vagator', 'Goa', 'Vagator Beach, Goa 403509', 'Chic beachfront resort at Vagator with upbeat vibe, ocean views, and nightlife access.', 4.6, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/794c3ca1-41ef-45bd-b4a3-9e2703fa76da.jpg", "https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/47b4dc04-906a-43ec-b1af-d1ecf279a046.jpg", "https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/061c4a8a-0251-4ed9-b427-dd4d3b6f2772.jpg"]', NOW()),

('itc-chola-chennai', 'ITC Grand Chola', 'Chennai', 'Tamil Nadu', '63 Mount Rd, Guindy, Chennai, Tamil Nadu 600032', 'Majestic luxury hotel in Chennai with grand architecture and curated culinary experiences.', 4.6, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/aa25cbde-9d24-4bc9-b8c7-0629c850ae78.jpg", "https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/e7902a55-b7b5-4d48-9819-f0fc77f13432.jpg", "https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/723d5adc-8660-4b41-ac04-b1b853e84c14.jpg"]', NOW()),

('wildflower-hall', 'Wildflower Hall', 'Mashobra', 'Himachal Pradesh', 'Chharabra, Shimla, Himachal Pradesh 171012', 'Himalayan retreat with cedar forests, mountain views, and tranquil luxury.', 4.8, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/e188f443-3c73-4a1c-b72d-e6372fcfe0b0.jpg", "https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/35b4aa9b-2b44-4154-9782-4e5da29269d6.jpg", "https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/f7e62f63-69aa-4ce6-a6cf-4a249467586b.jpg"]', NOW()),

('leela-bengaluru', 'The Leela Palace Bengaluru', 'Bengaluru', 'Karnataka', '23, HAL Old Airport Road, Bengaluru, Karnataka 560008', 'Urban palace with lush gardens and refined luxury in Bengaluru''s tech hub.', 4.7, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/111a16e0-0c51-4f25-8cb8-cae59fe13d1f.jpg", "https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/9a4f400f-f6f8-470d-a9d4-848fe90ab314.jpg", "https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/19932831-3e4f-43d0-98a4-50b9c1a77c5e.jpg"]', NOW()),

('paradise-isle-udupi', 'Paradise Isle Beach Resort', 'Malpe', 'Karnataka', 'Malpe Beach, Udupi, Karnataka 576108', 'Beachfront resort on Malpe Beach with sea views, pool, and easy access to St. Mary''s Island.', 4.4, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/bad6f028-1523-4044-b7e6-4784b4472c18.jpg", "https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/5dce6a0c-5c55-488a-aeb5-611a6acbc9a6.jpg", "https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/a6ab1a87-d7ef-4621-a362-a5f3d4d91ae9.jpg"]', NOW()),

('ocean-pearl-udupi', 'The Ocean Pearl Udupi', 'Udupi', 'Karnataka', 'Near Old Taluk Office, Ajjarkad, Udupi, Karnataka 576101', 'Modern city hotel in central Udupi with comfortable rooms and popular on-site dining.', 4.5, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/3801f8c2-6a75-4a4d-bd3b-0389ed0a6af1.jpg", "https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/4a04c1c1-9dec-4f00-8a2e-fa4ebc5289f7.jpg", "https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/ba7972de-65e5-4e0e-b972-3dad39fbcb40.jpg"]', NOW()),

('samanvay-udupi', 'Samanvay Boutique Hotel Udupi', 'Udupi', 'Karnataka', 'Near Govinda Kalyana Mantapa, Kinnimulki, Udupi, Karnataka 576101', 'Boutique stay with contemporary design close to Sri Krishna Matha and city attractions.', 4.6, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/672cd7de-5772-48e8-9ed9-80ebcf85acd6.jpg", "https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/5547d17f-e7f3-4a7d-b412-0778913272a7.jpg", "https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/f7340075-01f8-4a05-8a3c-8ebcaafec9aa.jpg"]', NOW());

-- Insert rooms for each hotel
-- Taj Mumbai
INSERT INTO rooms (id, hotelId, roomType, pricePerNightINR, images, createdAt) VALUES
(UUID(), 'taj-mumbai', 'Deluxe Sea View', 18500, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/add0df74-607a-4159-9382-24f78f9c06e6.jpg"]', NOW()),
(UUID(), 'taj-mumbai', 'Luxury Suite', 42000, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/6f1f5678-da2f-4c0c-964c-89813f7f8dc7.jpg"]', NOW());

-- Oberoi Udaivilas
INSERT INTO rooms (id, hotelId, roomType, pricePerNightINR, images, createdAt) VALUES
(UUID(), 'oberoi-udaivilas', 'Premier Room', 28000, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/57545192-8b55-427a-9473-d3cac342572a.jpg"]', NOW()),
(UUID(), 'oberoi-udaivilas', 'Private Pool Suite', 65000, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/dcd910fa-a792-4686-a17e-d1d0b5999180.jpg"]', NOW());

-- Kumarakom Lake Resort
INSERT INTO rooms (id, hotelId, roomType, pricePerNightINR, images, createdAt) VALUES
(UUID(), 'kumarakom-lake', 'Heritage Room', 14500, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/a2c10341-f819-4106-a2cf-c93c690a3f60.jpg"]', NOW()),
(UUID(), 'kumarakom-lake', 'Meandering Pool Villa', 32000, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/51af1beb-b681-446c-a3bd-7bb776781970.jpg"]', NOW());

-- W Goa
INSERT INTO rooms (id, hotelId, roomType, pricePerNightINR, images, createdAt) VALUES
(UUID(), 'w-goa', 'Wonderful Room', 16000, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/61461416-0569-467a-8f62-4e9ca3c0261d.jpg"]', NOW()),
(UUID(), 'w-goa', 'Ocean View Suite', 34000, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/0cebafc7-1321-4b67-9242-56ade7ecd89e.jpg"]', NOW());

-- ITC Grand Chola
INSERT INTO rooms (id, hotelId, roomType, pricePerNightINR, images, createdAt) VALUES
(UUID(), 'itc-chola-chennai', 'Executive Room', 12000, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/a4e0b86a-e35e-4af0-adc3-f481c0977899.jpg"]', NOW()),
(UUID(), 'itc-chola-chennai', 'Chola Suite', 28000, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/3814cfbe-f903-46d6-8242-7e19ca681ddb.jpg"]', NOW());

-- Wildflower Hall
INSERT INTO rooms (id, hotelId, roomType, pricePerNightINR, images, createdAt) VALUES
(UUID(), 'wildflower-hall', 'Mountain View Room', 18000, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/a21a1693-a103-4982-9928-752d81dd5a31.jpg"]', NOW()),
(UUID(), 'wildflower-hall', 'Highland Suite', 36000, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/e2ead674-f807-4653-bad8-643d73769d29.jpg"]', NOW());

-- Leela Palace Bengaluru
INSERT INTO rooms (id, hotelId, roomType, pricePerNightINR, images, createdAt) VALUES
(UUID(), 'leela-bengaluru', 'Premier City View', 15000, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/6570db55-27d9-4051-b9b9-e42c58d10d98.jpg"]', NOW()),
(UUID(), 'leela-bengaluru', 'Royal Suite', 38000, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/8449259b-1c5d-4c24-b18b-655ff8fcf3d1.jpg"]', NOW());

-- Paradise Isle Beach Resort
INSERT INTO rooms (id, hotelId, roomType, pricePerNightINR, images, createdAt) VALUES
(UUID(), 'paradise-isle-udupi', 'Sea View Deluxe', 8500, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/7c02c1c9-40ba-4551-8467-d20639176620.jpg"]', NOW()),
(UUID(), 'paradise-isle-udupi', 'Family Suite', 14500, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/08b679b3-e97d-48a2-9067-419a269e6d7a.jpg"]', NOW());

-- Ocean Pearl Udupi
INSERT INTO rooms (id, hotelId, roomType, pricePerNightINR, images, createdAt) VALUES
(UUID(), 'ocean-pearl-udupi', 'Executive Room', 6200, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/f826ac8d-8a74-4332-9645-c2685cdf6513.jpg"]', NOW()),
(UUID(), 'ocean-pearl-udupi', 'Club Suite', 9800, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/cb533b91-a0c3-4e25-90d3-510c648d7ad7.jpg"]', NOW());

-- Samanvay Boutique Hotel
INSERT INTO rooms (id, hotelId, roomType, pricePerNightINR, images, createdAt) VALUES
(UUID(), 'samanvay-udupi', 'Classic Room', 5400, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/62217322-4acb-44db-915c-72b038c02ef9.jpg"]', NOW()),
(UUID(), 'samanvay-udupi', 'Boutique Suite', 9200, '["https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/bda4b3a9-27ee-4b74-b7d5-c6f47ddc2b36.jpg"]', NOW());

-- Success message
SELECT 'Hotels and rooms imported successfully!' as message;
SELECT COUNT(*) as total_hotels FROM hotels;
SELECT COUNT(*) as total_rooms FROM rooms;
