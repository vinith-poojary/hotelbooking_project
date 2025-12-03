/**
* routes/bookings.js
* Booking routes
*/
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const bookingController = require('../controllers/bookingController');
router.post('/', authMiddleware, bookingController.createBooking);
router.get('/', authMiddleware, bookingController.getUserBookings);
router.get('/availability', bookingController.getHotelAvailability);
router.get('/:id', authMiddleware, bookingController.getBookingById);
router.put('/:id', authMiddleware, bookingController.updateBooking);
module.exports = router;