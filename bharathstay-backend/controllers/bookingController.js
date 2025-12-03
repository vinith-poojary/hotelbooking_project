/**
* controllers/bookingController.js
* Booking business logic
*/

const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');

exports.createBooking = (req, res, next) => {
  try {
    const { 
      hotelId, roomTypeId, checkIn, checkOut, rooms = 1, adults = 1, children = 0, 
      basePrice, addOns = null, notes = '',
      subtotalINR = 0, addOnsTotalINR = 0, gstINR = 0, serviceFeeINR = 0
    } = req.body;
    const userId = req.user.id;

    if (!hotelId || !checkIn || !checkOut || !basePrice) {
      return res.status(400).json({ status: 'ERROR', message: 'Missing required fields' });
    }

    const bookingId = uuidv4();
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));

  // Store breakdown as JSON in notes
  const breakdown = { subtotalINR, addOnsTotalINR, gstINR, serviceFeeINR };
  // Compute total from breakdown (fallback to basePrice if breakdown missing)
  const totalINR = Math.max(0, Math.round((subtotalINR || 0) + (gstINR || 0) + (serviceFeeINR || 0))) || basePrice;
    const notesWithBreakdown = JSON.stringify({ userNotes: notes, breakdown });

    pool.query('SELECT name, email, phone FROM users WHERE id = ?', [userId], (err, userResults) => {
      if (err) return next(err);
      pool.query('SELECT name FROM hotels WHERE id = ?', [hotelId], (err, hotelResults) => {
        if (err) return next(err);

        const guestName = userResults[0]?.name || 'Guest';
        const email = userResults[0]?.email || null;
        const phone = userResults[0]?.phone || null;
        const hotelName = hotelResults[0]?.name || 'Hotel';

        pool.query(
          'INSERT INTO bookings (id, userId, hotelId, hotelName, guestName, email, phone, checkIn, checkOut, rooms, adults, children, nights, basePrice, addOns, notes, status, total, currency) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [bookingId, userId, hotelId, hotelName, guestName, email, phone, checkIn, checkOut, rooms, adults, children, nights, basePrice, JSON.stringify(addOns), notesWithBreakdown, 'paid', totalINR, 'INR'],
          (err) => {
            if (err) return next(err);

            // Best-effort: persist add-on, tax, service fee totals, and roomTypeId into columns when present in schema
            const tryPersistExtraTotals = (cb) => {
              const sql = 'UPDATE bookings SET addOnsTotal = ?, taxTotal = ?, serviceFee = ?, roomTypeId = ? WHERE id = ?';
              pool.query(sql, [addOnsTotalINR, gstINR, serviceFeeINR, roomTypeId, bookingId], (uErr) => {
                if (uErr && uErr.code === 'ER_BAD_FIELD_ERROR') {
                  // Schema doesn't have these columns; ignore gracefully
                  return cb();
                }
                if (uErr) return cb(uErr);
                cb();
              });
            };

            tryPersistExtraTotals((persistErr) => {
              if (persistErr) return next(persistErr);

              // Return complete booking object with breakdown
              const booking = {
                id: bookingId,
                userId,
                hotelId,
                hotelName,
                guestName,
                checkIn,
                checkOut,
                rooms,
                adults,
                children,
                nights,
                basePrice,
                addOnsTotal: addOnsTotalINR,
                taxTotal: gstINR,
                total: totalINR,
                currency: 'INR',
                status: 'paid',
                addOns: addOns || [],
                notes,
                createdAt: new Date().toISOString(),
                guests: { adults, children },
                totalPriceINR: totalINR,
                roomTypeName: 'Room',
                subtotalINR,
                addOnsTotalINR,
                gstINR,
                serviceFeeINR
              };

              res.status(201).json({
                status: 'SUCCESS',
                message: 'Booking created successfully',
                booking
              });
            });
          }
        );
      });
    });
  } catch (error) {
    next(error);
  }
};

exports.getUserBookings = (req, res, next) => {
  try {
    const userId = req.user.id;
    pool.query('SELECT * FROM bookings WHERE userId = ? ORDER BY createdAt DESC', [userId], (err, results) => {
      if (err) return next(err);
      
      // Transform results to match frontend expectations
      const bookings = (results || []).map(booking => {
        let breakdown = { subtotalINR: 0, addOnsTotalINR: 0, gstINR: 0, serviceFeeINR: 0 };
        try {
          const parsed = JSON.parse(booking.notes || '{}');
          if (parsed.breakdown) breakdown = parsed.breakdown;
        } catch (e) { /* ignore parse errors */ }

        // Parse and normalize addOns: migrate old 'qty' field to 'unit'
        let addOns = [];
        try {
          const parsed = typeof booking.addOns === 'string' ? JSON.parse(booking.addOns || '[]') : (booking.addOns || []);
          addOns = parsed.map(addon => {
            // Migrate old qty field to unit
            if (addon.qty !== undefined && addon.unit === undefined) {
              return { ...addon, unit: addon.qty };
            }
            return addon;
          });
        } catch (e) {
          addOns = [];
        }

        return {
          ...booking,
          guests: {
            adults: booking.adults || 1,
            children: booking.children || 0
          },
          totalPriceINR: Number(booking.total) || Number(booking.basePrice) || 0,
          roomTypeName: booking.roomTypeName || 'Room',
          addOns,
          ...breakdown,  // Spread the breakdown fields
          // also expose legacy fields if present in schema; else mirror breakdown
          addOnsTotal: booking.addOnsTotal ?? breakdown.addOnsTotalINR,
          taxTotal: booking.taxTotal ?? breakdown.gstINR,
          serviceFee: booking.serviceFee ?? breakdown.serviceFeeINR,
        };
      });
      
      res.status(200).json({ status: 'SUCCESS', data: bookings });
    });
  } catch (error) {
    next(error);
  }
};

// Admin: get all bookings
exports.getAllBookings = (req, res, next) => {
  try {
    pool.query('SELECT * FROM bookings ORDER BY createdAt DESC', [], (err, results) => {
      if (err) return next(err);

      const bookings = (results || []).map((booking) => {
        let breakdown = { subtotalINR: 0, addOnsTotalINR: 0, gstINR: 0, serviceFeeINR: 0 };
        try {
          const parsed = JSON.parse(booking.notes || '{}');
          if (parsed.breakdown) breakdown = parsed.breakdown;
        } catch (e) { /* ignore parse */ }

        let addOns = [];
        try {
          const parsed = typeof booking.addOns === 'string' ? JSON.parse(booking.addOns || '[]') : (booking.addOns || []);
          addOns = parsed.map((addon) => {
            if (addon.qty !== undefined && addon.unit === undefined) {
              return { ...addon, unit: addon.qty };
            }
            return addon;
          });
        } catch (e) {
          addOns = [];
        }

        return {
          ...booking,
          guests: { adults: booking.adults || 1, children: booking.children || 0 },
          totalPriceINR: Number(booking.total) || Number(booking.basePrice) || 0,
          roomTypeName: booking.roomTypeName || 'Room',
          addOns,
          ...breakdown,
          addOnsTotal: booking.addOnsTotal ?? breakdown.addOnsTotalINR,
          taxTotal: booking.taxTotal ?? breakdown.gstINR,
          serviceFee: booking.serviceFee ?? breakdown.serviceFeeINR,
        };
      });

      res.status(200).json({ status: 'SUCCESS', data: bookings });
    });
  } catch (error) {
    next(error);
  }
};

exports.getBookingById = (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    pool.query('SELECT * FROM bookings WHERE id = ? AND userId = ?', [id, userId], (err, results) => {
      if (err) return next(err);
      if (results.length === 0) {
        return res.status(404).json({ status: 'ERROR', message: 'Booking not found' });
      }
      const raw = results[0];
      // Normalize like getUserBookings: parse notes breakdown and addOns JSON
      let breakdown = { subtotalINR: 0, addOnsTotalINR: 0, gstINR: 0, serviceFeeINR: 0 };
      try {
        const parsed = JSON.parse(raw.notes || '{}');
        if (parsed.breakdown) breakdown = parsed.breakdown;
      } catch (e) { /* ignore */ }

      // Parse and normalize addOns: migrate old 'qty' field to 'unit'
      let addOns = [];
      try {
        const parsed = typeof raw.addOns === 'string' ? JSON.parse(raw.addOns || '[]') : (raw.addOns || []);
        addOns = parsed.map(addon => {
          // Migrate old qty field to unit
          if (addon.qty !== undefined && addon.unit === undefined) {
            return { ...addon, unit: addon.qty };
          }
          return addon;
        });
      } catch (e) {
        addOns = [];
      }

      const booking = {
        ...raw,
        addOns,
        guests: { adults: raw.adults || 1, children: raw.children || 0 },
        totalPriceINR: Number(raw.total) || Number(raw.basePrice) || 0,
        roomTypeName: raw.roomTypeName || 'Room',
        ...breakdown,
        // also keep legacy fields if present
        addOnsTotal: raw.addOnsTotal ?? breakdown.addOnsTotalINR,
        taxTotal: raw.taxTotal ?? breakdown.gstINR,
        serviceFee: raw.serviceFee ?? breakdown.serviceFeeINR,
      };
      res.status(200).json({ status: 'SUCCESS', booking });
    });
  } catch (error) {
    next(error);
  }
};

exports.updateBooking = (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ status: 'ERROR', message: 'Status required' });
    }
    pool.query('UPDATE bookings SET status = ? WHERE id = ?', [status, id], (err) => {
      if (err) return next(err);
      res.status(200).json({ status: 'SUCCESS', message: 'Booking updated successfully' });
    });
  } catch (error) {
    next(error);
  }
};

exports.getHotelAvailability = (req, res, next) => {
  try {
    const { hotelId, roomTypeId, checkIn, checkOut } = req.query;
    
    if (!hotelId || !checkIn || !checkOut) {
      return res.status(400).json({ status: 'ERROR', message: 'hotelId, checkIn, and checkOut are required' });
    }

    // First, check if roomTypeId column exists
    pool.query('SHOW COLUMNS FROM bookings LIKE "roomTypeId"', [], (err, columns) => {
      if (err) return next(err);
      
      const hasRoomTypeIdColumn = columns && columns.length > 0;
      try { console.log('[availability] params', { hotelId, roomTypeId, checkIn, checkOut, hasRoomTypeIdColumn }); } catch(_) {}

      // Query all overlapping bookings for this hotel and room type (excluding cancelled/refunded)
      // Sum the rooms field to get total booked rooms
      let sql = `
        SELECT COALESCE(SUM(rooms), 0) AS bookedRooms
        FROM bookings
        WHERE hotelId = ? 
          AND status NOT IN ('cancelled', 'refunded')
          AND checkIn < ? 
          AND checkOut > ?
      `;
      const params = [hotelId, checkOut, checkIn];

      // If roomTypeId is provided AND column exists, filter by it
      if (roomTypeId && hasRoomTypeIdColumn) {
        sql += ' AND roomTypeId = ?';
        params.push(roomTypeId);
      }

      try { console.log('[availability] sql', sql, 'params', params); } catch(_) {}
      pool.query(sql, params, (err, results) => {
        if (err) return next(err);
        const bookedRooms = results[0]?.bookedRooms || 0;
        try { console.log('[availability] bookedRooms', bookedRooms); } catch(_) {}
        res.status(200).json({ status: 'SUCCESS', data: { bookedRooms } });
      });
    });
  } catch (error) {
    next(error);
  }
};
