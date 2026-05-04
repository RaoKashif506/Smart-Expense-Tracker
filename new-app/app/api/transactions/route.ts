import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { Transaction } from '@/app/api/src/models/Transaction';
import { Category, DEFAULT_CATEGORIES } from '@/app/api/src/models/Category';
import { User } from '@/app/api/src/models/User';

async function connectDB() {
  if (mongoose.connection.readyState >= 1) return;
  
  let mongoURI = process.env.MONGODB_URI;
  // Force local DB if cloud DB is failing or missing
  if (!mongoURI || mongoURI.includes('cluster0')) {
    mongoURI = 'mongodb://127.0.0.1:27017/expense-tracker';
  }
  
  console.log(`○ Connecting to MongoDB...`);
  await mongoose.connect(mongoURI, {
    serverSelectionTimeoutMS: 5000,
  });
}

export async function GET() {
  try {
    await connectDB();
    const transactions = await Transaction.find().sort({ date: -1 }).limit(50).lean();
    return NextResponse.json({ data: transactions });
  } catch (error: any) {
    return NextResponse.json({ error: { message: `GET_ERROR: ${error.message}` } }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const body = await req.json();
    console.log('○ Received Transaction:', body);

    const authHeader = req.headers.get('authorization');
    let userId;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const token = authHeader.slice(7);
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key') as any;
        userId = decoded.userId;
      } catch (e) {
        console.warn('Auth token invalid');
      }
    }

    // Auto-create/Fallback user
    if (!userId) {
      let user = await User.findOne();
      if (!user) {
        user = new User({
          email: 'test@example.com',
          fullName: 'Test User',
          passwordHash: 'password123',
        });
        await user.save();
      }
      userId = user._id;
    }

    // Verify/Seed category
    let category = await Category.findOne({ name: body.category, type: body.type });
    if (!category) {
      for (const cat of DEFAULT_CATEGORIES) {
        await Category.updateOne(
          { name: cat.name, type: cat.type },
          { $set: cat },
          { upsert: true }
        );
      }
      category = await Category.findOne({ name: body.category, type: body.type });
    }

    if (!category) {
      return NextResponse.json({ error: { message: `CATEGORY_NOT_FOUND: ${body.category}` } }, { status: 400 });
    }

    const transaction = new Transaction({
      userId,
      type: body.type,
      amount: Number(body.amount),
      category: body.category,
      description: body.description || `${body.category} ${body.type}`,
      date: body.date ? new Date(body.date) : new Date(),
    });

    await transaction.save();
    console.log('✓ Transaction saved:', transaction._id);

    return NextResponse.json({
      data: {
        ...transaction.toObject(),
        _id: transaction._id?.toString(),
      },
    });
  } catch (error: any) {
    console.error('POST_ERROR:', error);
    return NextResponse.json({ 
      error: { 
        message: `SERVER_ERROR: ${error.message}`,
        details: error.name
      } 
    }, { status: 500 });
  }
}
