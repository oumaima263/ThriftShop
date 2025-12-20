"use strict";
/**
 * Error Handler Middleware
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
const loggingService_1 = require("../services/loggingService");
function errorHandler(err, req, res, _next) {
    console.error('API Error:', err);
    // Log error to database
    (0, loggingService_1.logError)({
        type: 'API_ERROR',
        message: err.message,
        stack: err.stack,
        platform: 'API',
        url: req.url,
        domain: req.hostname,
        req,
    }).catch(console.error); // Don't block response if logging fails
    // Don't expose internal errors to users
    const isProduction = process.env.NODE_ENV === 'production';
    res.status(500).json({
        success: false,
        error: isProduction ? 'An unexpected error occurred' : err.message,
        ...(isProduction ? {} : { stack: err.stack }),
    });
}
//# sourceMappingURL=errorHandler.js.map