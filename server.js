require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./src/config/db');
const router = express.Router();

const app = express();

// Temporary in-memory storage (replace with MySQL in production)
let tasks = [
  { id: 1, title: "Learn React", completed: false },
  { id: 2, title: "Build Task Tracker", completed: false }
];

// Middleware
app.use(cors({
  origin: 'http://localhost:3001', // Your React port
  credentials: true
}));
app.use(express.json());
app.get("/api/v1/tasks", (req, res) => {
  res.json([{ id: 1, title: "Sample Task" }]);
});


// Enhanced DB connection with retry logic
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
    // For production: const [rows] = await pool.query('SELECT * FROM tasks');
    res.status(200).json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { title } = req.body;
    if (!title) return res.status(400).json({ error: "Title is required" });
    
    const newTask = {
      id: Date.now(),
      title,
      completed: false
    };
    
    // ACTUAL MYSQL INSERT
    const [result] = await pool.query(
      'INSERT INTO tasks (id, title, completed) VALUES (?, ?, ?)',
      [newTask.id, newTask.title, newTask.completed]
    );
    
    console.log('MySQL Insert Result:', result); // Debug log
    res.status(201).json(newTask);
  } catch (err) {
    console.error('MySQL Error:', err); // Detailed error logging
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const task = tasks.find(t => t.id === Number(id));
    
    if (!task) return res.status(404).json({ error: "Task not found" });
    
    task.completed = !task.completed;
    // For production: await pool.query('UPDATE tasks SET completed = ? WHERE id = ?', [task.completed, id]);
    res.status(200).json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    tasks = tasks.filter(t => t.id !== Number(id));
    // For production: await pool.query('DELETE FROM tasks WHERE id = ?', [id]);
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
    
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`• Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`• Database: ${process.env.DB_HOST || 'localhost'}`);
      console.log(`• API Docs: http://localhost:${PORT}/api/v1/tasks`);
    });
  } catch (err) {
    console.error('⛔ Failed to start server:', err);
    process.exit(1);
  }
};

startServer();