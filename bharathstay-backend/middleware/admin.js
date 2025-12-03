/**
 * middleware/admin.js
 * Admin authorization middleware. Ensures the authenticated user has admin privileges.
 */

const pool = require('../config/database')

/**
 * Requires auth middleware to have already populated req.user with { id, ... }.
 * Looks up the user and checks role/isAdmin flags.
 */
module.exports = function adminOnly(req, res, next) {
  try {
    const userId = req.user && req.user.id
    if (!userId) {
      return res.status(401).json({ status: 'ERROR', message: 'Unauthorized' })
    }

    pool.query('SELECT role, isAdmin FROM users WHERE id = ? LIMIT 1', [userId], (err, results) => {
      if (err) return next(err)
      const row = results && results[0]
      const isAdmin = row && (row.isAdmin === 1 || row.isAdmin === true || row.role === 'admin')
      if (!isAdmin) {
        return res.status(403).json({ status: 'ERROR', message: 'Admin access required' })
      }
      next()
    })
  } catch (e) {
    return res.status(500).json({ status: 'ERROR', message: 'Admin check failed', error: e.message })
  }
}
