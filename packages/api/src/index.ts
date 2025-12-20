/**
 * DealDrop API Server
 * 
 * Built on transparency and user-first principles:
 * - Clear affiliate disclosure on all codes
 * - User feedback publicly visible
 * - Privacy-focused (minimal data collection)
 * - Quality-based ranking (NOT affiliate commission based)
 */

import 'dotenv/config';
import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { codesRouter } from './routes/codes';
import { merchantsRouter } from './routes/merchants';
import { categoriesRouter } from './routes/categories';
import { feedbackRouter } from './routes/feedback';
import { affiliateRouter } from './routes/affiliate';
import { analyticsRouter } from './routes/analytics';
import trackingRouter from './routes/tracking';
import { conversionRouter } from './routes/conversion';
import adminRouter from './routes/admin';
import dataSalesRouter from './routes/dataSales';
import userRouter from './routes/user';
import { errorHandler } from './middleware/errorHandler';
import { rateLimiter } from './middleware/rateLimiter';

const app: Application = express();
const PORT = process.env.API_PORT || 3001;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true,
}));
app.use(express.json());
app.use(rateLimiter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API info with transparency statement
app.get('/api', (req, res) => {
  res.json({
    name: 'DealDrop API',
    version: '1.0.0',
    transparency: {
      message: 'DealDrop operates with complete transparency.',
      affiliateDisclosure: 'Some codes are affiliate links. This is clearly marked on each code.',
      ranking: 'Codes are ranked by quality and user benefit, NOT by affiliate commission.',
      privacy: 'We do not sell user data. Privacy is our priority.',
      adFree: 'DealDrop is completely ad-free.',
    },
    endpoints: {
      codes: '/api/codes',
      merchants: '/api/merchants',
      feedback: '/api/feedback',
      analytics: '/api/analytics',
      tracking: '/api/tracking',
      admin: '/api/admin',
      dataSales: '/api/data-sales',
      user: '/api/user',
    },
  });
});

// Routes
app.use('/api/codes', codesRouter);
app.use('/api/merchants', merchantsRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/feedback', feedbackRouter);
app.use('/api/affiliate', affiliateRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/tracking', trackingRouter);
app.use('/api/conversion', conversionRouter);
app.use('/api/admin', adminRouter);
app.use('/api/data-sales', dataSalesRouter);
app.use('/api/user', userRouter);

// Error handling
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`
🎯 DealDrop API Server
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🌐 Running on: http://localhost:${PORT}
📚 API Docs:   http://localhost:${PORT}/api
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
💡 Transparency First | User Privacy | Ad-Free
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `);
});

export default app;


