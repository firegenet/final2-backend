const Joi = require('joi');

// Task validation schema
const taskSchema = Joi.object({
  title: Joi.string().min(3).max(100).required(),
  description: Joi.string().min(10).max(500),
  status: Joi.string().valid('pending', 'in-progress', 'completed').default('pending'),
  dueDate: Joi.date().greater('now'),
  priority: Joi.string().valid('low', 'medium', 'high').default('medium')
});

// Validate task data (for both create and update)
exports.validateTaskData = (data, isUpdate = false) => {
  const schema = isUpdate ? taskSchema.fork(Object.keys(taskSchema.describe().keys), (schema) => schema.optional()) : taskSchema;
  return schema.validate(data, { abortEarly: false });
};

// Middleware version for routes
exports.validateTask = (req, res, next) => {
  const { error } = validateTaskData(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      error: error.details.map(e => e.message).join(', ')
    });
  }
  next();
};