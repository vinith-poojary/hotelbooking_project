/**
 * routes/admin.js
 * Admin-only routes for managing bookings and reviews.
 */
const express = require('express')
const router = express.Router()
const auth = require('../middleware/auth')
const adminOnly = require('../middleware/admin')

const bookingController = require('../controllers/bookingController')
const reviewController = require('../controllers/reviewController')
const hotelController = require('../controllers/hotelController')

// Bookings
router.get('/bookings', auth, adminOnly, bookingController.getAllBookings)

// Reviews
router.get('/reviews', auth, adminOnly, reviewController.getAllReviews)
router.patch('/reviews/:id', auth, adminOnly, reviewController.updateReview)
router.delete('/reviews/:id', auth, adminOnly, reviewController.deleteReview)

// Hotels
router.post('/hotels', auth, adminOnly, hotelController.createHotel)
router.get('/hotels', auth, adminOnly, hotelController.getAllHotelsAdmin)
router.patch('/hotels/:id', auth, adminOnly, hotelController.updateHotel)
router.delete('/hotels/:id', auth, adminOnly, hotelController.deleteHotel)

module.exports = router
