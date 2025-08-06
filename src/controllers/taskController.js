const Task = require('../models/task');
const validateTaskData = () => ({ error: null }); // Mock validation

/**
 * @desc    Get all tasks
 * @route   GET /api/v1/tasks
 * @access  Public
 */
exports.getAllTasks = async (req, res) => {
  try {
    // Add pagination and filtering
    const { page = 1, limit = 10, status } = req.query;
    const { tasks, total } = await Task.getAll({
      page: parseInt(page),
      limit: parseInt(limit),
      status
    });

    res.json({
      success: true,
      count: tasks.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      data: tasks
    });
  } catch (err) {
    console.error('Error fetching tasks:', err);
    res.status(500).json({ 
      success: false,
      error: 'Server error while fetching tasks'
    });
  }
};

/**
 * @desc    Get single task
 * @route   GET /api/v1/tasks/:id
 * @access  Public
 */
exports.getTask = async (req, res) => {  // Changed from getTaskById to match route
  try {
    const task = await Task.getById(req.params.id);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        error: `Task not found with id ${req.params.id}`
      });
    }

    res.json({
      success: true,
      data: task
    });
  } catch (err) {
    console.error(`Error fetching task ${req.params.id}:`, err);
    
    if (err.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        error: 'Invalid task ID format'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Server error while fetching task'
    });
  }
};

/**
 * @desc    Create new task
 * @route   POST /api/v1/tasks
 * @access  Private
 */
exports.createTask = async (req, res) => {
  try {
    // Validate request body
    const { error } = validateTaskData(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        error: error.details[0].message
      });
    }

    const taskData = {
      ...req.body,
      user: req.user?.id // Optional chaining if authentication exists
    };

    const newTask = await Task.create(taskData);

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: newTask
    });
  } catch (err) {
    console.error('Error creating task:', err);
    
    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        error: 'Task with this title already exists'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Server error while creating task'
    });
  }
};

/**
 * @desc    Update task
 * @route   PUT /api/v1/tasks/:id
 * @access  Private
 */
exports.updateTask = async (req, res) => {
  try {
    // Validate request body
    const { error } = validateTaskData(req.body, true); // Pass true for update validation
    if (error) {
      return res.status(400).json({
        success: false,
        error: error.details[0].message
      });
    }

    const task = await Task.getById(req.params.id);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        error: `Task not found with id ${req.params.id}`
      });
    }

    // Check task ownership if authentication exists
    if (req.user && task.user.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to update this task'
      });
    }

    const updatedTask = await Task.update(req.params.id, req.body);

    res.json({
      success: true,
      message: 'Task updated successfully',
      data: updatedTask
    });
  } catch (err) {
    console.error(`Error updating task ${req.params.id}:`, err);
    
    if (err.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        error: 'Invalid task ID format'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Server error while updating task'
    });
  }
};

/**
 * @desc    Delete task
 * @route   DELETE /api/v1/tasks/:id
 * @access  Private
 */
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.getById(req.params.id);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        error: `Task not found with id ${req.params.id}`
      });
    }

    // Check task ownership if authentication exists
    if (req.user && task.user.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to delete this task'
      });
    }

    await Task.delete(req.params.id);

    res.json({
      success: true,
      message: 'Task deleted successfully',
      data: {}
    });
  } catch (err) {
    console.error(`Error deleting task ${req.params.id}:`, err);
    
    if (err.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        error: 'Invalid task ID format'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Server error while deleting task'
    });
  }
};