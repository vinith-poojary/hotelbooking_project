/**
 * scripts/run-migration.js
 * Script to create password_reset_tokens table
 * Note: Foreign key constraint removed to avoid MySQL compatibility issues
 */

const mysql = require('mysql2');
require('dotenv').config();
const fs = require('fs');
const path = require('path');

// Create connection
const connection = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'bharathstay_db',
  port: process.env.DB_PORT || 3306
});

console.log('🔄 Running migration: create-password-reset-table');
console.log('� Database:', process.env.DB_NAME || 'bharathstay_db');

connection.connect((err) => {
  if (err) {
    console.error('❌ Database connection error:', err.message);
    process.exit(1);
  }

  console.log('✅ Connected to database');

  // SQL to create table (without foreign key for initial testing)
  const sql = `
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id VARCHAR(36) PRIMARY KEY,
      userId VARCHAR(36) NOT NULL,
      token VARCHAR(255) NOT NULL UNIQUE,
      expiresAt DATETIME NOT NULL,
      used BOOLEAN DEFAULT FALSE,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_token (token),
      INDEX idx_user_expires (userId, expiresAt)
    );
  `;

  // Execute SQL
  connection.query(sql, (err, results) => {
    if (err) {
      console.error('❌ Migration failed:', err.message);
      connection.end();
      process.exit(1);
    }

    console.log('✅ Migration completed successfully');
    console.log('📝 Table "password_reset_tokens" created');

    connection.end();
    console.log('🎉 Migration complete! You can now use the password reset feature.');
    process.exit(0);
  });
});
