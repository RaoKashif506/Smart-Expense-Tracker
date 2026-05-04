import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { Transaction } from '@/app/api/src/models/Transaction';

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

export async function GET(req: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') || 'expense';
    
    const daysBack = 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysBack);

    const transactions = await Transaction.find({
      type,
      date: { $gte: startDate },
    }).lean();

    const groupedByDate: { [key: string]: number } = {};
    transactions.forEach((t: any) => {
      const dateStr = t.date.toISOString().split('T')[0];
      groupedByDate[dateStr] = (groupedByDate[dateStr] || 0) + t.amount;
    });

    const chartData = [];
    for (let i = daysBack - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      chartData.push({
        date: dateStr,
        amount: groupedByDate[dateStr] || 0,
      });
    }

    return NextResponse.json({ data: chartData });
  } catch (error: any) {
    return NextResponse.json({ error: { message: error.message } }, { status: 500 });
  }
}
