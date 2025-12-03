/**
 * config/database.js
 * MySQL database connection pool
 */

const mysql = require('mysql2');
require('dotenv').config();

const pool = mysql.createPool({
  connectionLimit: 10,
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'bharathstay_db',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

// Test the connection
pool.getConnection((err, connection) => {
  if (err) {
    console.error('❌ Database connection error:', err.message);
    console.error('Error code:', err.code);
    console.error('Error details:', err);
    if (err.code === 'PROTOCOL_CONNECTION_LOST') console.error('💡 Database connection was closed.');
    if (err.code === 'ER_CON_COUNT_ERROR') console.error('💡 Database has too many connections.');
    if (err.code === 'ECONNREFUSED') console.error('💡 MySQL server is not running or not accessible on port', process.env.DB_PORT || 3306);
    if (err.code === 'ER_ACCESS_DENIED_ERROR') console.error('💡 Access denied. Check DB_USER and DB_PASSWORD in .env file');
    if (err.code === 'ER_BAD_DB_ERROR') console.error('💡 Database does not exist. Create the database:', process.env.DB_NAME || 'bharathstay_db');
    return;
  }
  if (connection) {
    // Set max_allowed_packet for this session
    connection.query('SET GLOBAL max_allowed_packet=67108864', (err) => {
      if (err) {
        console.log('⚠️ Note: Could not set max_allowed_packet globally. Using connection-level setting.');
      }
    });
    
    connection.release();
    console.log('✅ Database connected successfully');
    
    // Auto-migration: Add roomTypeId column if it doesn't exist
    pool.query('SHOW COLUMNS FROM bookings LIKE "roomTypeId"', [], (err, columns) => {
      if (err) {
        console.error('⚠️ Could not check for roomTypeId column:', err.message);
        return;
      }
      if (!columns || columns.length === 0) {
        console.log('🔄 Adding roomTypeId column to bookings table...');
        pool.query('ALTER TABLE bookings ADD COLUMN roomTypeId VARCHAR(255)', (err) => {
          if (err) {
            console.error('⚠️ Could not add roomTypeId column:', err.message);
          } else {
            console.log('✅ roomTypeId column added successfully');
          }
        });
      }
    });
  }
  return;
});

module.exports = pool;