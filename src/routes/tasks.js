const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController'); // Fixed path
const { validateTask } = require('../middleware/validation');

router.route('/')
  .get(taskController.getAllTasks)
  .post(validateTask, taskController.createTask);

router.route('/:id')
  .get(taskController.getTask)
  .put(validateTask, taskController.updateTask)
  .delete(taskController.deleteTask);

module.exports = router;