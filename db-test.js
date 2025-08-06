const mysql = require('mysql2/promise');
require('dotenv').config();

async function testConnection() {
  console.log("Testing connection with these credentials:");
  console.log({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD ? "******" : "undefined",
    database: process.env.DB_NAME,
    port: process.env.DB_PORT
  });

  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      port: process.env.DB_PORT
    });
    console.log('✅ MySQL connection successful!');
    await connection.end();
  } catch (err) {
    console.error('❌ Connection failed:', err.message);
    console.log('\nTroubleshooting:');
    if (err.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('- Verify your MySQL username/password in .env');
      console.log('- Try resetting password: ALTER USER "root"@"localhost" IDENTIFIED BY "new_password";');
    } else if (err.code === 'ER_BAD_DB_ERROR') {
      console.log('- Database does not exist. Create it with:');
      console.log('  CREATE DATABASE task_tracker;');
    } else if (err.code === 'ECONNREFUSED') {
      console.log('- MySQL service not running. Start it with:');
      console.log('  net start MySQL80');
    }
  }
}

testConnection();
