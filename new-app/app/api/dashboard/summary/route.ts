import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { Transaction } from '@/app/api/src/models/Transaction';
import { startOfMonth, endOfMonth, subMonths } from 'date-fns';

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
    
    const now = new Date();
    const currentMonthStart = startOfMonth(now);
    const currentMonthEnd = endOfMonth(now);

    const transactions = await Transaction.find({
      date: { $gte: currentMonthStart, $lte: currentMonthEnd }
    }).lean();

    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach((t: any) => {
      if (t.type === 'income') totalIncome += t.amount;
      else totalExpenses += t.amount;
    });

    return NextResponse.json({
      data: {
        currentBalance: totalIncome - totalExpenses,
        totalExpenses: totalExpenses,
        totalIncome: totalIncome,
        monthlyExpenses: totalExpenses,
        monthlyExpenseChangePercent: 0,
        monthlyIncome: totalIncome,
        monthlyIncomeChangePercent: 0,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: { message: error.message } }, { status: 500 });
  }
}
