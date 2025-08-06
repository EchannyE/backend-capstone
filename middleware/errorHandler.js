// import
import mongoose from 'mongoose';

const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  let statusCode = 500;
  let message = err.message || "Internal server error";

  // Handle Mongoose validation error
  if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    const errors = Object.values(err.errors).map(el => el.message);
    message = `Validation Error: ${errors.join(', ')}`;
  }

  // Handle duplicate key error
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message = `Duplicate field value: ${field}. Please use another value!`;
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};

export default errorHandler;