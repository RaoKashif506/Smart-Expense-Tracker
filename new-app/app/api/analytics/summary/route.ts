import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { Transaction } from '@/app/api/src/models/Transaction';
import { startOfDay, subDays, format } from 'date-fns';

async function connectDB() {
  if (mongoose.connection.readyState >= 1) return;
  let mongoURI = process.env.MONGODB_URI;
  if (!mongoURI || mongoURI.includes('cluster0')) {
    mongoURI = 'mongodb://127.0.0.1:27017/expense-tracker';
  }
  await mongoose.connect(mongoURI);
}

export async function GET() {
  try {
    await connectDB();
    
    // Summary Data
    const allTransactions = await Transaction.find().lean();
    let totalIncome = 0;
    let totalExpenses = 0;
    
    allTransactions.forEach((t: any) => {
      if (t.type === 'income') totalIncome += t.amount;
      else totalExpenses += t.amount;
    });

    // Daily Data (Last 7 Days)
    const dailyData = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(startOfDay(new Date()), i);
      const nextDate = new Date(date);
      nextDate.setDate(date.getDate() + 1);
      
      const dayTransactions = await Transaction.find({
        type: 'expense',
        date: { $gte: date, $lt: nextDate }
      }).lean();
      
      const amount = dayTransactions.reduce((sum, t) => sum + t.amount, 0);
      
      dailyData.push({
        day: format(date, 'EEE'),
        amount: amount
      });
    }

    return NextResponse.json({
      data: {
        totalIncome,
        totalExpenses,
        netBalance: totalIncome - totalExpenses,
        dailyExpenses: dailyData,
        topCategories: [] // Would group by category here
      }
    });
  } catch (error: any) {
    return NextResponse.json({ error: { message: error.message } }, { status: 500 });
  }
}
