import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import 'express-async-errors';

import { connectDB } from './utils/db';
import authRoutes from './routes/auth';
import transactionRoutes from './routes/transactions';
import userRoutes from './routes/users';
import dashboardRoutes from './routes/dashboard';
import { authMiddleware } from './middleware/auth';
import { errorHandler } from './middleware/errorHandler';
import { Category, DEFAULT_CATEGORIES } from './models/Category';

dotenv.config({ path: '.env.local', override: true });

const app = express();
const PORT = process.env.PORT || 3001;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';

// Middleware
app.use(cors({
  origin: CORS_ORIGIN,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', async (req: Request, res: Response) => {
  const categoryCount = await Category.countDocuments();
  res.json({ 
    status: 'ok', 
    message: 'Server is running',
    stats: {
      categories: categoryCount
    }
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/transactions', authMiddleware, transactionRoutes);
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/dashboard', authMiddleware, dashboardRoutes);

// Global error handling
app.use(errorHandler);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.path} not found`,
    },
  });
});

// Start server
async function start() {
  try {
    // Try to connect to MongoDB, but don't fail if unavailable
    try {
      await connectDB();
      
      // Auto-seed categories
      console.log('○ Checking categories...');
      for (const cat of DEFAULT_CATEGORIES) {
        await Category.updateOne(
          { name: cat.name, type: cat.type },
          { $set: cat },
          { upsert: true }
        );
      }
      console.log('✓ Categories synchronized');
    } catch (dbError) {
      console.warn('⚠ MongoDB not available - running in offline mode');
      console.warn('Database operations will fail. Please set up MongoDB at mongodb://localhost:27017/');
    }

    app.listen(PORT, () => {
      console.log(`✓ Server running on http://localhost:${PORT}`);
      console.log(`✓ CORS enabled for ${CORS_ORIGIN}`);
    });
  } catch (error) {
    console.error('✗ Failed to start server:', error);
    process.exit(1);
  }
}

start();
