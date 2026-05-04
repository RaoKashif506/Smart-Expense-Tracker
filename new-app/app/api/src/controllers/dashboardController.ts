import { Response } from 'express';
import { startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { AuthRequest } from '../middleware/auth';
import { Transaction } from '../models/Transaction';
import { DashboardSummary, ChartData } from '../types/index';
import { createError } from '../middleware/errorHandler';

export async function getSummary(
  req: AuthRequest,
  res: Response<{ data?: DashboardSummary; error?: any }>
): Promise<void> {
  if (!req.userId) {
    throw createError(401, 'UNAUTHORIZED', 'User not authenticated');
  }

  const now = new Date();
  const currentMonthStart = startOfMonth(now);
  const currentMonthEnd = endOfMonth(now);
  const previousMonthStart = startOfMonth(subMonths(now, 1));
  const previousMonthEnd = endOfMonth(subMonths(now, 1));

  // Current month
  const currentExpenses = await Transaction.aggregate([
    {
      $match: {
        userId: req.userId as any,
        type: 'expense',
        date: { $gte: currentMonthStart, $lte: currentMonthEnd },
      },
    },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);

  const currentIncome = await Transaction.aggregate([
    {
      $match: {
        userId: req.userId as any,
        type: 'income',
        date: { $gte: currentMonthStart, $lte: currentMonthEnd },
      },
    },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);

  // Previous month
  const previousExpenses = await Transaction.aggregate([
    {
      $match: {
        userId: req.userId as any,
        type: 'expense',
        date: { $gte: previousMonthStart, $lte: previousMonthEnd },
      },
    },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);

  const previousIncome = await Transaction.aggregate([
    {
      $match: {
        userId: req.userId as any,
        type: 'income',
        date: { $gte: previousMonthStart, $lte: previousMonthEnd },
      },
    },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);

  const currentExpenseAmount = currentExpenses[0]?.total || 0;
  const currentIncomeAmount = currentIncome[0]?.total || 0;
  const previousExpenseAmount = previousExpenses[0]?.total || 0;
  const previousIncomeAmount = previousIncome[0]?.total || 0;

  const currentBalance = currentIncomeAmount - currentExpenseAmount;

  const monthlyExpenseChangePercent =
    previousExpenseAmount === 0
      ? 0
      : ((currentExpenseAmount - previousExpenseAmount) / previousExpenseAmount) * 100;

  const monthlyIncomeChangePercent =
    previousIncomeAmount === 0
      ? 0
      : ((currentIncomeAmount - previousIncomeAmount) / previousIncomeAmount) * 100;

  res.json({
    data: {
      currentBalance,
      totalExpenses: currentExpenseAmount,
      totalIncome: currentIncomeAmount,
      monthlyExpenses: currentExpenseAmount,
      monthlyExpenseChangePercent,
      monthlyIncome: currentIncomeAmount,
      monthlyIncomeChangePercent,
    },
  });
}

export async function getChartData(
  req: AuthRequest,
  res: Response<{ data?: ChartData[]; error?: any }>
): Promise<void> {
  if (!req.userId) {
    throw createError(401, 'UNAUTHORIZED', 'User not authenticated');
  }

  const { range = '30d', type = 'expense' } = req.query;

  let daysBack = 30;
  if (range === '7d') {
    daysBack = 7;
  } else if (range === '90d') {
    daysBack = 90;
  }

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - daysBack);
  startDate.setHours(0, 0, 0, 0);

  const transactions = await Transaction.find({
    userId: req.userId,
    type,
    date: { $gte: startDate },
  }).lean();

  // Group by date
  const groupedByDate: { [key: string]: number } = {};

  transactions.forEach((t) => {
    const dateStr = t.date.toISOString().split('T')[0];
    if (!groupedByDate[dateStr]) {
      groupedByDate[dateStr] = 0;
    }
    groupedByDate[dateStr] += t.amount;
  });

  // Generate chart data
  const chartData: ChartData[] = [];
  for (let i = daysBack - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);
    const dateStr = date.toISOString().split('T')[0];

    chartData.push({
      date: dateStr,
      amount: groupedByDate[dateStr] || 0,
    });
  }

  res.json({
    data: chartData,
  });
}

export async function getCategoryBreakdown(
  req: AuthRequest,
  res: Response<{ data?: any[]; error?: any }>
): Promise<void> {
  if (!req.userId) {
    throw createError(401, 'UNAUTHORIZED', 'User not authenticated');
  }

  const { type = 'expense' } = req.query;

  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const breakdown = await Transaction.aggregate([
    {
      $match: {
        userId: req.userId as any,
        type,
        date: { $gte: monthStart, $lte: monthEnd },
      },
    },
    {
      $group: {
        _id: '$category',
        amount: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    { $sort: { amount: -1 } },
  ]);

  res.json({
    data: breakdown.map((item) => ({
      category: item._id,
      amount: item.amount,
      count: item.count,
    })),
  });
}
