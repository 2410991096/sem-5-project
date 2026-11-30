export function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // 1. Mongoose validation errors (400)
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(', ') || 'Validation error';
  }

  // 2. Duplicate key errors (409, naming the field)
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || err.keyPattern || {})[0] || 'field';
    if (field === 'username') {
      message = 'Username already taken';
    } else if (field === 'email') {
      message = 'Email already registered';
    } else {
      message = `Duplicate value entered for ${field}. Please use another value.`;
    }
  }

  // 3. Invalid ObjectIds (400)
  if (err.name === 'CastError' && (err.kind === 'ObjectId' || err.path === '_id' || err.path?.includes('id'))) {
    statusCode = 400;
    message = `Invalid ID format for ${err.path || 'resource'}: ${err.value}`;
  }

  // Ensure status code is valid HTTP error status
  if (statusCode < 400 || statusCode > 599) {
    statusCode = 500;
  }

  res.status(statusCode).json({
    message,
  });
}

export default errorHandler;