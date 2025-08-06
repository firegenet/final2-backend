const mysql = require('mysql2/promise');
require('dotenv').config();
const express = require('express');
const cors = require('cors');

// Database pool configuration
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000
});

const router = express.Router();
const app = express();

// Environment validation
const requiredEnvVars = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];
requiredEnvVars.forEach(env => {
  if (!process.env[env]) {
    console.error(`⛔ Missing environment variable: ${env}`);
    process.exit(1);
  }
});

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3001',
  credentials: true
}));
app.use(express.json());

// Database initialization
const initializeDatabase = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        completed BOOLEAN DEFAULT FALSE
      )
    `);
    console.log('✅ Database table verified');
  } catch (err) {
    console.error('❌ Failed to initialize database:', err);
    throw err;
  }
};

// Database connection test
const testDbConnection = async () => {
  try {
    const conn = await pool.getConnection();
    console.log('✅ MySQL Connected');
    conn.release();
    return true;
  } catch (err) {
    console.error('❌ MySQL Connection Error:', err.message);
    console.log('Retrying in 5 seconds...');
    await new Promise(resolve => setTimeout(resolve, 5000));
    return testDbConnection();
  }
};

// API Routes
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM tasks');
    res.status(200).json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { title } = req.body;
    if (!title) return res.status(400).json({ error: "Title is required" });
    
    const [result] = await pool.query(
      'INSERT INTO tasks (title, completed) VALUES (?, ?)',
      [title, false]
    );
    
    const newTask = { 
      id: result.insertId, 
      title, 
      completed: false 
    };
    
    res.status(201).json(newTask);
  } catch (err) {
    console.error('MySQL Error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { completed } = req.body;
    
    await pool.query(
      'UPDATE tasks SET completed = ? WHERE id = ?',
      [completed, id]
    );
    
    res.status(200).json({ id, completed });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM tasks WHERE id = ?', [id]);
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Versioned API endpoint
app.use('/api/v1/tasks', router);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK',
    db: pool ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString()
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Task Tracker API',
    endpoints: {
      tasks: '/api/v1/tasks',
      health: '/health'
    }
  });
});

// Error handling middleware
app.use((req, res, next) => {
  res.status(404).json({ 
    error: 'Endpoint not found',
    path: req.path
  });
});

app.use((err, req, res, next) => {
  console.error('[SERVER ERROR]', err.stack);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// Server startup
const startServer = async () => {
  try {
    await testDbConnection();
    await initializeDatabase();
    
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`• Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`• Database: ${process.env.DB_HOST}`);
      console.log(`• API Docs: http://localhost:${PORT}/api/v1/tasks`);
    });
  } catch (err) {
    console.error('⛔ Failed to start server:', err);
    process.exit(1);
  }
};

startServer();