const mongoose = require('mongoose');

/**
 * Validate that the :id route parameter is a valid MongoDB ObjectId.
 */
function validateObjectId(req, res, next) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({
      message: 'Invalid product ID format',
    });
  }
  return next();
}

module.exports = validateObjectId;
