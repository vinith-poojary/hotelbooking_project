/**
* routes/favorites.js
* Favorite/saved hotels routes
*/
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const favoriteController = require('../controllers/favoriteController');
router.get('/', authMiddleware, favoriteController.getFavorites);
router.post('/:hotelId', authMiddleware, favoriteController.addFavorite);
router.delete('/:hotelId', authMiddleware, favoriteController.removeFavorite);
module.exports = router;