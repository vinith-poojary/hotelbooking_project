/**
 * server.js
 * Main Express server entry point
 * Initializes middleware, routes, and database connection
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

// Import routes
const authRoutes = require('./routes/auth');
const hotelRoutes = require('./routes/hotels');
const bookingRoutes = require('./routes/bookings');
const reviewRoutes = require('./routes/reviews');
const favoriteRoutes = require('./routes/favorites');
const adminRoutes = require('./routes/admin');

// Import database
const pool = require('./config/database');

// Import middleware
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 8000;

// ============================================
// MIDDLEWARE
// ============================================

// Allowed frontend origins for CORS
const allowedOrigins = [
  'http://localhost:3000',
  'http://10.206.182.1:8000', // Add your frontend IP here
  'http://172.18.0.122:8000', // Common dev host used by front-end in this workspace
  'http://10.141.111.1:8000', // Added to allow dev machine IP from error
  'http://localhost:8000', // Allow direct localhost:8000 requests (if front-end is served there)
  'http://127.0.0.1:8000', // Also allow 127.0.0.1 (sometimes used by dev servers)
  'http://127.0.0.1:3000', // Common alternate dev host
  'http://10.86.217.1:3000' // Current frontend dev server
];

// CORS Configuration
const corsOptions = {
  origin: function(origin, callback) {
    // Allow requests with no origin like Postman or Curl
    if (!origin) return callback(null, true);

    // 1) Explicit allowlist check
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    // 2) Permit common local dev IPs (localhost, 127.0.0.1, private LAN ranges)
    try {
      const u = new URL(origin);
      const host = u.hostname;
      const isLocalDevHost = (
        host === 'localhost' ||
        host === '127.0.0.1' ||
        /^10\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.test(host) ||
        /^192\.168\.(\d{1,3})\.(\d{1,3})$/.test(host) ||
        /^172\.(1[6-9]|2\d|3[0-1])\.(\d{1,3})\.(\d{1,3})$/.test(host)
      );
      if (isLocalDevHost) {
        return callback(null, true);
      }
    } catch (e) {
      // If URL parsing fails, fall through to deny
    }

    // 3) Deny everything else
    return callback(new Error('CORS policy does not allow this origin.'), false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Cache-Control', 'Pragma', 'Expires']
};

app.use(cors(corsOptions));

// Ensure preflight OPTIONS requests are handled with the same CORS settings
app.options('*', cors(corsOptions));

// Additional CORS headers for complex requests
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && (allowedOrigins.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+)(:\d+)?$/.test(origin))) {
    res.header('Access-Control-Allow-Origin', origin);
    res.header('Access-Control-Allow-Credentials', 'true');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  }
  next();
});

app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path} - Origin: ${req.headers.origin || 'none'}`);
  next();
});

// ============================================
// HEALTH CHECK
// ============================================

app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// ============================================
// DATABASE CONNECTION TEST
// ============================================

app.get('/api/db-status', (req, res) => {
  pool.getConnection((err, connection) => {
    if (err) {
      return res.status(500).json({
        status: 'ERROR',
        message: 'Database connection failed',
        error: err.message
      });
    }
    
    connection.ping((err) => {
      connection.release();
      if (err) {
        return res.status(500).json({
          status: 'ERROR',
          message: 'Database ping failed',
          error: err.message
        });
      }
      res.status(200).json({
        status: 'OK',
        message: 'Database connected successfully',
        timestamp: new Date().toISOString()
      });
    });
  });
});

// ============================================
// ROUTES
// ============================================

app.use('/api/auth', authRoutes);
app.use('/api/hotels', hotelRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/admin', adminRoutes);

// ============================================
// 404 HANDLER
// ============================================

app.use((req, res) => {
  res.status(404).json({
    status: 'ERROR',
    message: 'Endpoint not found',
    path: req.path,
    method: req.method
  });
});

// ============================================
// ERROR HANDLER (must be last)
// ============================================

app.use(errorHandler);

// ============================================
// START SERVER
// ============================================

const server = app.listen(PORT, () => {
  console.log('');
  console.log('╔════════════════════════════════════════╗');
  console.log('║   🏨 BHARATHSTAY BACKEND SERVER 🏨   ║');
  console.log('╚════════════════════════════════════════╝');
  console.log('');
  console.log(`✅ Server running on: http://localhost:${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔐 CORS enabled for: ${allowedOrigins.join(', ')}`);
  console.log('');
  console.log('Available Endpoints:');
  console.log('  📍 Health Check: GET /health');
  console.log('  📍 DB Status: GET /api/db-status');
  console.log('  📍 Auth: /api/auth/*');
  console.log('  📍 Hotels: /api/hotels/*');
  console.log('  📍 Bookings: /api/bookings/*');
  console.log('  📍 Reviews: /api/reviews/*');
  console.log('  📍 Favorites: /api/favorites/*');
  console.log('  🔐 Admin: /api/admin/*');
  console.log('');
  
  // Set MySQL max_allowed_packet to handle large image uploads
  pool.query('SET GLOBAL max_allowed_packet=67108864', (err) => {
    if (err) {
      console.log('⚠️  Could not set max_allowed_packet globally (may need admin privileges)');
    } else {
      console.log('✅ MySQL max_allowed_packet set to 64MB');
    }
  });
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    pool.end();
    process.exit(0);
  });
});

module.exports = app;

// ============================================
// GLOBAL ERROR SAFETY NETS
// ============================================

// Log unhandled promise rejections to avoid crashing the server
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Log uncaught exceptions instead of crashing
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});