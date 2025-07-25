const db = require('../config/db');

const Task = {
  getAll: async () => {
    const [rows] = await db.query('SELECT * FROM tasks');
    return rows;
  },

  create: async (taskData) => {
    const [result] = await db.query('INSERT INTO tasks SET ?', taskData);
    return { id: result.insertId, ...taskData };
  },

  getById: async (id) => {
    const [rows] = await db.query('SELECT * FROM tasks WHERE id = ?', [id]);
    return rows[0];
  },

  update: async (id, updates) => {
    await db.query('UPDATE tasks SET ? WHERE id = ?', [updates, id]);
    return { id, ...updates };
  },

  delete: async (id) => {
    await db.query('DELETE FROM tasks WHERE id = ?', [id]);
    return true;
  }
};

module.exports = Task;