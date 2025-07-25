require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./config/db');

const app = express();

// Test DB connection
pool.getConnection()
  .then(() => console.log('✅ MySQL Connected'))
  .catch(err => console.error('❌ MySQL Connection Error:', err));

// Middleware
app.use(cors());
app.use(express.json()); // This enables JSON body parsing

// Routes
const taskRoutes = require('./routes/tasks');
app.use('/api/tasks', taskRoutes); // All task routes will be under /api/tasks

// Unified task-tracker endpoint (choose one approach)
// Option 1: Redirect to your existing tasks route
app.post('/task-tracker', (req, res) => {
  // Forward to your existing tasks endpoint
  return res.redirect(307, '/api/tasks'); // 307 preserves POST method
});

// Option 2: Or implement it directly (better approach)
/*
const taskController = require('./controllers/taskController');
app.post('/task-tracker', taskController.createTask);
*/

// Test route
app.get('/', (req, res) => {
  res.send('Task Tracker API');
});

// Error handling middleware
app.use((req, res, next) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something broke!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));