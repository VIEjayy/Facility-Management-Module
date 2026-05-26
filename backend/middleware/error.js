// Custom global error-handling middleware for uniform JSON responses
export const errorHandler = (err, req, res, next) => {
  console.error('SERVER_ERROR:', err.stack || err.message || err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error occurred.';

  res.status(statusCode).json({
    error: message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
};
