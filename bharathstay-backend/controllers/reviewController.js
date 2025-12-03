/**
* controllers/reviewController.js
* Review business logic
*/


const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');

exports.createReview = (req, res, next) => {
  try {
    const { hotelId, rating, title, comment, author, verified } = req.body;
    if (!hotelId || !rating || !title || !comment || !author) {
      return res.status(400).json({ status: 'ERROR', message: 'Missing required fields' });
    }
    
    // Validate rating is between 1-5
    const numRating = Number(rating);
    if (isNaN(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({ status: 'ERROR', message: 'Rating must be between 1 and 5' });
    }

    // First check if user already has a review for this hotel
    pool.query(
      'SELECT id FROM reviews WHERE hotelId = ? AND author = ?',
      [hotelId, author],
      (err, results) => {
        if (err) return next(err);
        
        if (results && results.length > 0) {
          return res.status(400).json({ 
            status: 'ERROR', 
            message: 'You have already submitted a review for this hotel' 
          });
        }

        // If no existing review, create new one
        const reviewId = uuidv4();
        pool.query(
          'INSERT INTO reviews (id, hotelId, rating, title, comment, author, verified, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())',
          [reviewId, hotelId, numRating, title, comment, author, verified || false],
          (err) => {
            if (err) return next(err);
            
            // Return the complete review object
            const newReview = {
              id: reviewId,
              hotelId,
              rating: numRating,
              title,
              comment,
              author,
              verified: verified || false,
              createdAt: new Date().toISOString()
            };
            
            res.status(201).json({
              status: 'SUCCESS',
              message: 'Review created successfully',
              review: newReview
            });
          }
        );
      }
    );
  } catch (error) {
    next(error);
  }
};

exports.getReviewsByHotel = (req, res, next) => {
  try {
    const { hotelId } = req.params;
    pool.query(
      'SELECT * FROM reviews WHERE hotelId = ? ORDER BY createdAt DESC',
      [hotelId],
      (err, results) => {
        if (err) return next(err);
        res.status(200).json({ status: 'SUCCESS', data: results || [] });
      }
    );
  } catch (error) {
    next(error);
  }
};

exports.deleteReview = (req, res, next) => {
  try {
    const { id } = req.params;
    pool.query('DELETE FROM reviews WHERE id = ?', [id], (err) => {
      if (err) return next(err);
      res.status(200).json({ status: 'SUCCESS', message: 'Review deleted successfully' });
    });
  } catch (error) {
    next(error);
  }
};

// Admin: get all reviews
exports.getAllReviews = (req, res, next) => {
  try {
    pool.query('SELECT * FROM reviews ORDER BY createdAt DESC', [], (err, results) => {
      if (err) return next(err)
      res.status(200).json({ status: 'SUCCESS', data: results || [] })
    })
  } catch (error) {
    next(error)
  }
}

// Admin: update a review (e.g., verify/unverify or edit fields)
exports.updateReview = (req, res, next) => {
  try {
    const { id } = req.params
    const { verified, title, comment, rating } = req.body

    // Build dynamic update set
    const fields = []
    const values = []
    if (typeof verified === 'boolean') { fields.push('verified = ?'); values.push(verified) }
    if (typeof title === 'string') { fields.push('title = ?'); values.push(title) }
    if (typeof comment === 'string') { fields.push('comment = ?'); values.push(comment) }
    if (typeof rating !== 'undefined') { 
      const r = Number(rating)
      if (Number.isNaN(r) || r < 1 || r > 5) {
        return res.status(400).json({ status: 'ERROR', message: 'Rating must be between 1 and 5' })
      }
      fields.push('rating = ?'); values.push(r)
    }

    if (fields.length === 0) {
      return res.status(400).json({ status: 'ERROR', message: 'No fields to update' })
    }

    const sql = `UPDATE reviews SET ${fields.join(', ')} WHERE id = ?`
    values.push(id)
    pool.query(sql, values, (err) => {
      if (err) return next(err)
      res.status(200).json({ status: 'SUCCESS', message: 'Review updated successfully' })
    })
  } catch (error) {
    next(error)
  }
}
