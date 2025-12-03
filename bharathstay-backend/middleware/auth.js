const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  try {
    // Extract token from Authorization header "Bearer <token>"
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ status: 'ERROR', message: 'No token provided' });
    }
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_secret_key');
    req.user = decoded; // Attach decoded user info to request object
    next(); // Continue to next middleware or route handler
  } catch (error) {
    res.status(401).json({ status: 'ERROR', message: 'Invalid token', error: error.message });
  }
};

module.exports = authMiddleware;
