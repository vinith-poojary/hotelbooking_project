/**
* controllers/favoriteController.js
* Favorite/saved hotels business logic
*/


const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');

exports.getFavorites = (req, res, next) => {
  try {
    const userId = req.user.id;
    pool.query(
      'SELECT h.* FROM hotels h INNER JOIN favorites f ON h.id = f.hotelId WHERE f.userId = ?',
      [userId],
      (err, results) => {
        if (err) return next(err);
        res.status(200).json({ status: 'SUCCESS', data: results || [] });
      }
    );
  } catch (error) {
    next(error);
  }
};

exports.addFavorite = (req, res, next) => {
  try {
    const { hotelId } = req.params;
    const userId = req.user.id;
    const favoriteId = uuidv4();

    pool.query(
      'INSERT INTO favorites (id, userId, hotelId) VALUES (?, ?, ?)',
      [favoriteId, userId, hotelId],
      (err) => {
        if (err) {
          if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ status: 'ERROR', message: 'Already favorited' });
          }
          return next(err);
        }
        res.status(201).json({ status: 'SUCCESS', message: 'Hotel added to favorites' });
      }
    );
  } catch (error) {
    next(error);
  }
};

exports.removeFavorite = (req, res, next) => {
  try {
    const { hotelId } = req.params;
    const userId = req.user.id;

    pool.query(
      'DELETE FROM favorites WHERE userId = ? AND hotelId = ?',
      [userId, hotelId],
      (err) => {
        if (err) return next(err);
        res.status(200).json({ status: 'SUCCESS', message: 'Hotel removed from favorites' });
      }
    );
  } catch (error) {
    next(error);
  }
};
