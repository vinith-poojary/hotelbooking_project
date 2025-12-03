const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkLocation() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'bharathstay_db'
  });

  const [rows] = await conn.query(
    'SELECT id, name, address FROM hotels WHERE name LIKE ? OR address LIKE ?',
    ['%Kediyoor%', '%Brahmagiri%']
  );
  
  console.log('Hotels found:');
  console.log(JSON.stringify(rows, null, 2));
  
  await conn.end();
}

checkLocation().catch(console.error);
