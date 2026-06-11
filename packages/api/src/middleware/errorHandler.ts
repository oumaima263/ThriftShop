/**
 * Error Handler Middleware
 */

import type { Request, Response, NextFunction } from 'express';
import { logError } from '../services/loggingService';

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
) {
  console.error('API Error:', err);

  // Log error to database
  logError({
    type: 'API_ERROR',
    message: err.message,
    stack: err.stack,
    platform: 'API',
    url: req.url,
    domain: req.hostname,
    req,
  }).catch(console.error); // Don't block response if logging fails

  res.status(500).json({
    success: false,
    error: 'An unexpected error occurred',
  });
}






