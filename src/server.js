require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./config/db');

const app = express();

// Middleware - must come before routes
app.use(cors());
app.use(express.json());

// Test DB connection immediately
pool.getConnection()
  .then(conn => {
    console.log('✅ MySQL Connected');
    conn.release(); // Release the connection back to the pool
  })
  .catch(err => {
    console.error('❌ MySQL Connection Error:', err);
    process.exit(1); // Exit if DB connection fails
  });

// Routes
const taskRoutes = require('./routes/tasks');
app.use('/api/tasks', taskRoutes);

// Unified task-tracker endpoint (simplified)
app.post('/task-tracker', (req, res) => {
  res.redirect(307, '/api/tasks');
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

// Root endpoint
app.get('/', (req, res) => {
  res.send('Task Tracker API - Documentation at /api-docs');
});

// Error handling
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Internal Server Error',
    message: err.message 
  });
});

// Server startup
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0'; // Critical for Railway

app.listen(PORT, HOST, () => {
  console.log(`🚀 Server running on http://${HOST}:${PORT}`);
  console.log(`• Database: ${process.env.DB_HOST || 'localhost'}`);
});