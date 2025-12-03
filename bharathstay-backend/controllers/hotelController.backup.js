/**
* controllers/hotelController.js
* Hotel business logic
*/
const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');

exports.getAllHotels = (req, res, next) => {
  try {
    const { city, state } = req.query;
    let query = 'SELECT * FROM hotels WHERE 1=1';
    const params = [];
    if (city) {
      query += ' AND city LIKE ?';
      params.push(`%${city}%`);
    }
    if (state) {
      query += ' AND state LIKE ?';
      params.push(`%${state}%`);
    }
    query += ' ORDER BY rating DESC';
    
    pool.query(query, params, (err, hotels) => {
      if (err) return next(err);
      
      if (hotels.length === 0) {
        return res.status(200).json({ status: 'SUCCESS', data: [] });
      }
      
      // Fetch rooms for all hotels
      const hotelIds = hotels.map(h => h.id);
      pool.query('SELECT * FROM rooms WHERE hotelId IN (?)', [hotelIds], (err, rooms) => {
        if (err) return next(err);
        
        // Group rooms by hotelId
        const roomsByHotel = {};
        rooms.forEach(room => {
          if (!roomsByHotel[room.hotelId]) {
            roomsByHotel[room.hotelId] = [];
          }
          roomsByHotel[room.hotelId].push(room);
        });
        
        // Attach rooms to each hotel
        const hotelsWithRooms = hotels.map(hotel => ({
          ...hotel,
          rooms: roomsByHotel[hotel.id] || []
        }));
        
        res.status(200).json({ status: 'SUCCESS', data: hotelsWithRooms });
      });
    });
  } catch (error) {
    next(error);
  }
};

exports.getHotelById = (req, res, next) => {
  try {
    const { id } = req.params;
    pool.query('SELECT * FROM hotels WHERE id = ?', [id], (err, hotels) => {
      if (err) return next(err);
      if (hotels.length === 0) {
        return res.status(404).json({ status: 'ERROR', message: 'Hotel not found' });
      }
      const hotel = hotels[0];
      pool.query('SELECT * FROM rooms WHERE hotelId = ?', [id], (err, rooms) => {
        if (err) return next(err);
        res.status(200).json({ status: 'SUCCESS', hotel: { ...hotel, rooms: rooms || [] } });
      });
    });
  } catch (error) {
    next(error);
  }
};

exports.searchHotels = (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) {
      return res.status(400).json({ status: 'ERROR', message: 'Search query too short' });
    }
    const searchTerm = `%${q}%`;
    const query = 'SELECT * FROM hotels WHERE name LIKE ? OR city LIKE ? OR state LIKE ?';
    
    pool.query(query, [searchTerm, searchTerm, searchTerm], (err, hotels) => {
      if (err) return next(err);
      
      if (hotels.length === 0) {
        return res.status(200).json({ status: 'SUCCESS', data: [] });
      }
      
      // Fetch rooms for all hotels
      const hotelIds = hotels.map(h => h.id);
      pool.query('SELECT * FROM rooms WHERE hotelId IN (?)', [hotelIds], (err, rooms) => {
        if (err) return next(err);
        
        // Group rooms by hotelId
        const roomsByHotel = {};
        rooms.forEach(room => {
          if (!roomsByHotel[room.hotelId]) {
            roomsByHotel[room.hotelId] = [];
          }
          roomsByHotel[room.hotelId].push(room);
        });
        
        // Attach rooms to each hotel
        const hotelsWithRooms = hotels.map(hotel => ({
          ...hotel,
          rooms: roomsByHotel[hotel.id] || []
        }));
        
        res.status(200).json({ status: 'SUCCESS', data: hotelsWithRooms });
      });
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Create a new hotel with room types
 */
exports.createHotel = async (req, res, next) => {
  let connection;
  
  try {
    const { name, city, state, address, description, hotelImages, roomTypes } = req.body;

    // Validate required fields
    if (!name || !city || !state || !address) {
      return res.status(400).json({ error: 'Missing required fields: name, city, state, address' });
    }

    if (!hotelImages || hotelImages.length === 0) {
      return res.status(400).json({ error: 'At least one hotel image is required' });
    }

    if (!roomTypes || roomTypes.length === 0) {
      return res.status(400).json({ error: 'At least one room type is required' });
    }

    // Validate room types
    for (let i = 0; i < roomTypes.length; i++) {
      const rt = roomTypes[i];
      if (!rt.name || !rt.price || !rt.image) {
        return res.status(400).json({ 
          error: `Room type ${i + 1} is missing required fields (name, price, image)` 
        });
      }
      if (parseFloat(rt.price) <= 0) {
        return res.status(400).json({ 
          error: `Room type ${i + 1} price must be greater than 0` 
        });
      }
    }

  // Get connection after validation
  connection = await pool.promise().getConnection();

    await connection.beginTransaction();

    // Sanitize images
    const sanitizeImages = (arr) =>
      Array.isArray(arr) ? arr.filter((s) => typeof s === 'string' && (s.startsWith('http') || s.startsWith('data:'))) : [];
    const sanitizedHotelImages = sanitizeImages(hotelImages);
    if (sanitizedHotelImages.length === 0) {
      await connection.rollback();
      return res.status(400).json({ error: 'At least one valid hotel image is required' });
    }

    // Generate hotel ID
    const hotelId = uuidv4();

    // Insert hotel
    const hotelQuery = `
      INSERT INTO hotels (id, name, city, state, address, description, images)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    await connection.query(hotelQuery, [
      hotelId,
      name,
      city,
      state,
      address,
      description || null,
      JSON.stringify(sanitizedHotelImages)
    ]);

    // Insert room types
    const roomQuery = `
      INSERT INTO rooms (id, hotelId, roomType, pricePerNightINR, images)
      VALUES (?, ?, ?, ?, ?)
    `;
    
    for (const roomType of roomTypes) {
      const roomId = uuidv4();
      const imageArr = Array.isArray(roomType.image) ? roomType.image : [roomType.image];
      const sanitizedRoomImages = sanitizeImages(imageArr);
      if (sanitizedRoomImages.length === 0) {
        await connection.rollback();
        return res.status(400).json({ error: `Invalid image for room type ${roomType.name || ''}` });
      }
      await connection.query(roomQuery, [
        roomId,
        hotelId,
        roomType.name,
        parseFloat(roomType.price),
        JSON.stringify([sanitizedRoomImages[0]])
      ]);
    }

    await connection.commit();

    res.status(201).json({
      message: 'Hotel created successfully',
      hotelId,
      hotel: {
        id: hotelId,
        name,
        city,
        state,
        address,
        description,
        images: hotelImages,
        roomTypes: roomTypes.length
      }
    });
  } catch (error) {
   if (connection) await connection.rollback();
    console.error('Error creating hotel:', error);
    next(error);
  } finally {
   if (connection) connection.release();
  }
};

/**
 * Admin: Get all hotels for management
 */
exports.getAllHotelsAdmin = async (req, res, next) => {
  try {
    const query = `
      SELECT 
        h.id,
        h.name,
        h.city,
        h.state,
        h.address,
        h.description,
        h.rating,
        h.images,
        h.createdAt,
        COUNT(DISTINCT r.id) as roomTypeCount,
        MIN(r.pricePerNightINR) as minPrice,
        MAX(r.pricePerNightINR) as maxPrice
      FROM hotels h
      LEFT JOIN rooms r ON h.id = r.hotelId
      GROUP BY h.id
      ORDER BY h.createdAt DESC
    `;
    
    const [hotels] = await pool.promise().query(query);

    // Parse JSON fields
    const formattedHotels = hotels.map(hotel => ({
      ...hotel,
      images: hotel.images ? JSON.parse(hotel.images) : [],
      rating: hotel.rating ? parseFloat(hotel.rating) : null,
      minPrice: hotel.minPrice ? parseFloat(hotel.minPrice) : null,
      maxPrice: hotel.maxPrice ? parseFloat(hotel.maxPrice) : null,
      roomTypeCount: parseInt(hotel.roomTypeCount) || 0
    }));

    res.json(formattedHotels);
  } catch (error) {
    console.error('Error fetching hotels:', error);
    next(error);
  }
};

/**
 * Admin: Update a hotel
 */
exports.updateHotel = async (req, res, next) => {
  let connection;
  
  try {
    const { id } = req.params;
    const { name, city, state, address, description, hotelImages, roomTypes } = req.body;

    connection = await pool.promise().getConnection();

    await connection.beginTransaction();

    // Sanitize images
    const sanitizeImages = (arr) =>
      Array.isArray(arr) ? arr.filter((s) => typeof s === 'string' && (s.startsWith('http') || s.startsWith('data:'))) : [];
    const sanitizedHotelImages = sanitizeImages(hotelImages);
    if (!sanitizedHotelImages || sanitizedHotelImages.length === 0) {
      await connection.rollback();
      return res.status(400).json({ error: 'At least one valid hotel image is required' });
    }

    // Update hotel
    const hotelQuery = `
      UPDATE hotels 
      SET name = ?, city = ?, state = ?, address = ?, description = ?, images = ?
      WHERE id = ?
    `;
    const [result] = await connection.query(hotelQuery, [
      name,
      city,
      state,
      address,
      description || null,
      JSON.stringify(sanitizedHotelImages),
      id
    ]);

    if (result.affectedRows === 0) {
      await connection.rollback();
      return res.status(404).json({ error: 'Hotel not found' });
    }

    // Delete existing room types
    await connection.query('DELETE FROM rooms WHERE hotelId = ?', [id]);

    // Insert new room types
    if (roomTypes && roomTypes.length > 0) {
      const roomQuery = `
        INSERT INTO rooms (id, hotelId, roomType, pricePerNightINR, images)
        VALUES (?, ?, ?, ?, ?)
      `;
      
      for (const roomType of roomTypes) {
        const roomId = uuidv4();
        const imageArr = Array.isArray(roomType.image) ? roomType.image : [roomType.image];
        const sanitizedRoomImages = sanitizeImages(imageArr);
        if (sanitizedRoomImages.length === 0) {
          await connection.rollback();
          return res.status(400).json({ error: `Invalid image for room type ${roomType.name || ''}` });
        }
        await connection.query(roomQuery, [
          roomId,
          id,
          roomType.name,
          parseFloat(roomType.price),
          JSON.stringify([sanitizedRoomImages[0]])
        ]);
      }
    }

    await connection.commit();

    res.json({ message: 'Hotel updated successfully' });
  } catch (error) {
   if (connection) await connection.rollback();
    console.error('Error updating hotel:', error);
    next(error);
  } finally {
   if (connection) connection.release();
  }
};

/**
 * Admin: Delete a hotel
 */
exports.deleteHotel = async (req, res, next) => {
  let connection;
  
  try {
    connection = await pool.promise().getConnection();
    const { id } = req.params;

    await connection.beginTransaction();

    // Check if hotel has bookings
    const [bookings] = await connection.query(
      'SELECT COUNT(*) as count FROM bookings WHERE hotelId = ?',
      [id]
    );

    if (bookings[0].count > 0) {
      await connection.rollback();
      return res.status(400).json({ 
        error: 'Cannot delete hotel with existing bookings' 
      });
    }

    // Delete room types
    await connection.query('DELETE FROM rooms WHERE hotelId = ?', [id]);

    // Delete hotel
    const [result] = await connection.query('DELETE FROM hotels WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      await connection.rollback();
      return res.status(404).json({ error: 'Hotel not found' });
    }

    await connection.commit();

    res.json({ message: 'Hotel deleted successfully' });
  } catch (error) {
     if (connection) await connection.rollback();
    console.error('Error deleting hotel:', error);
    next(error);
  } finally {
     if (connection) connection.release();
  }
};
