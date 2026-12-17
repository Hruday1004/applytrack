const mongoose = require('mongoose');
const { ApiError } = require('./errorHandler');

module.exports = function validateId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(new ApiError(400, 'Invalid application id'));
  }
  next();
};
