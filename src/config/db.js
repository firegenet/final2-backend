// src/config/db.js

const mysql = require('mysql2/promise');
require('dotenv').config();

// Create a connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Optional: test the connection once at startup
(async () => {
  try {
    const [rows] = await pool.query('SELECT 1 + 1 AS solution');
    console.log('✅ MySQL Pool connected, test result:', rows[0].solution);
  } catch (err) {
    console.error('❌ Pool connection failed:', err.message);
    if (err.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('Check your MySQL username/password in .env');
    } else if (err.code === 'ER_BAD_DB_ERROR') {
      console.log('Check that the database exists and is accessible');
    }
  }
})();

module.exports = pool;