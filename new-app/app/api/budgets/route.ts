import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { User } from '@/app/api/src/models/User';

// We'll use a simple Budget schema for now
const budgetSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: String, required: true },
  amount: { type: Number, required: true },
  month: { type: String, required: true }, // e.g. "2024-05"
}, { timestamps: true });

const Budget = mongoose.models.Budget || mongoose.model('Budget', budgetSchema);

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
    const budgets = await Budget.find().lean();
    return NextResponse.json({ data: budgets });
  } catch (error: any) {
    return NextResponse.json({ error: { message: error.message } }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const body = await req.json();
    
    let user = await User.findOne();
    if (!user) {
      user = new User({ email: 'test@example.com', fullName: 'Test User', passwordHash: 'pw' });
      await user.save();
    }

    const budget = new Budget({
      userId: user._id,
      category: body.category,
      amount: body.amount,
      month: new Date().toISOString().slice(0, 7),
    });

    await budget.save();
    return NextResponse.json({ data: budget });
  } catch (error: any) {
    return NextResponse.json({ error: { message: error.message } }, { status: 500 });
  }
}
