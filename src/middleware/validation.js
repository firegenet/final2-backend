const { validateTaskData } = require('../utils/validation');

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