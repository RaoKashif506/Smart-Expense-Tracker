import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { Category, DEFAULT_CATEGORIES } from '@/app/api/src/models/Category';

async function connectDB() {
  if (mongoose.connection.readyState >= 1) return;
  
  let mongoURI = process.env.MONGODB_URI;
  if (!mongoURI || mongoURI.includes('cluster0')) {
    mongoURI = 'mongodb://127.0.0.1:27017/expense-tracker';
  }
  
  await mongoose.connect(mongoURI, {
    serverSelectionTimeoutMS: 5000,
  });
}

export async function GET() {
  try {
    await connectDB();
    let categories = await Category.find().sort({ type: 1, name: 1 }).lean();

    if (categories.length === 0) {
      console.log('○ Seeding categories...');
      for (const cat of DEFAULT_CATEGORIES) {
        await Category.updateOne(
          { name: cat.name, type: cat.type },
          { $set: cat },
          { upsert: true }
        );
      }
      categories = await Category.find().sort({ type: 1, name: 1 }).lean();
    }

    return NextResponse.json({
      data: categories.map((c: any) => ({
        ...c,
        _id: c._id?.toString(),
      })),
    });
  } catch (error: any) {
    console.error('CATEGORIES_ERROR:', error);
    return NextResponse.json({ error: { message: `CATEGORIES_ERROR: ${error.message}` } }, { status: 500 });
  }
}
