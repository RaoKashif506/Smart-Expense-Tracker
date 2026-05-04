import { Response } from 'express';
import { z } from 'zod';
import { AuthRequest } from '../middleware/auth';
import { Transaction } from '../models/Transaction';
import { Category, DEFAULT_CATEGORIES } from '../models/Category';
import { CreateTransactionRequest, TransactionResponse } from '../types/index';
import { createError } from '../middleware/errorHandler';

function getCategoryLookupKey(type: 'expense' | 'income', category: string): string {
  return `${type}:${category}`;
}

// Validation schema
const createTransactionSchema = z.object({
  type: z.enum(['expense', 'income']),
  amount: z.number().positive('Amount must be positive'),
  category: z.string().min(1, 'Category is required'),
  description: z.string().min(1, 'Description is required'),
  date: z.string().datetime(),
  notes: z.string().optional(),
});

const updateTransactionSchema = z.object({
  type: z.enum(['expense', 'income']).optional(),
  amount: z.number().positive().optional(),
  category: z.string().optional(),
  description: z.string().optional(),
  date: z.string().datetime().optional(),
  notes: z.string().optional(),
});

export async function createTransaction(
  req: AuthRequest,
  res: Response<{ data?: TransactionResponse; error?: any }>
): Promise<void> {
  if (!req.userId) {
    throw createError(401, 'UNAUTHORIZED', 'User not authenticated');
  }

  const body = createTransactionSchema.parse(req.body);

  // Verify category exists
  let category = await Category.findOne({
    name: body.category,
    type: body.type,
  });

  // If category missing, it might be a seeding issue - try to seed and check again
  if (!category) {
    console.log('○ Category missing during transaction creation, attempting emergency seed...');
    await Category.insertMany(DEFAULT_CATEGORIES).catch(() => {}); // Ignore duplicate errors
    category = await Category.findOne({
      name: body.category,
      type: body.type,
    });
  }

  if (!category) {
    throw createError(400, 'INVALID_CATEGORY', `Invalid category "${body.category}" for ${body.type}`);
  }

  const transaction = new Transaction({
    userId: req.userId,
    type: body.type,
    amount: body.amount,
    category: body.category,
    description: body.description,
    date: new Date(body.date),
    notes: body.notes,
  });

  await transaction.save();

  res.status(201).json({
    data: {
      ...transaction.toObject(),
      _id: transaction._id?.toString(),
      userId: transaction.userId.toString(),
      categoryDetails: category?.toObject(),
    } as any,
  });
}

export async function getTransactions(
  req: AuthRequest,
  res: Response<{ data?: TransactionResponse[]; error?: any }>
): Promise<void> {
  if (!req.userId) {
    throw createError(401, 'UNAUTHORIZED', 'User not authenticated');
  }

  const {
    type,
    page = '1',
    limit = '10',
    category,
    from,
    to,
    search,
  } = req.query;

  const pageNum = Math.max(1, parseInt(page as string) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit as string) || 10));
  const skip = (pageNum - 1) * limitNum;

  // Build query
  const query: any = { userId: req.userId };

  if (type) {
    query.type = type;
  }

  if (category) {
    query.category = category;
  }

  if (from || to) {
    query.date = {};
    if (from) {
      query.date.$gte = new Date(from as string);
    }
    if (to) {
      query.date.$lte = new Date(to as string);
    }
  }

  if (search) {
    query.$or = [
      { description: { $regex: search, $options: 'i' } },
      { notes: { $regex: search, $options: 'i' } },
    ];
  }

  const transactions = await Transaction.find(query)
    .sort({ date: -1 })
    .skip(skip)
    .limit(limitNum)
    .lean();

  const total = await Transaction.countDocuments(query);

  // Enrich with category details
  const categories = await Category.find({}).lean();
  const categoryMap = new Map(
    categories.map((c) => [getCategoryLookupKey(c.type, c.name), c])
  );

  const enrichedTransactions = transactions.map((t) => ({
    ...t,
    _id: t._id?.toString(),
    userId: t.userId.toString(),
    categoryDetails: categoryMap.get(getCategoryLookupKey(t.type, t.category)),
  })) as any[];

  res.json({
    data: enrichedTransactions,
  });
}

export async function getTransaction(
  req: AuthRequest,
  res: Response<{ data?: TransactionResponse; error?: any }>
): Promise<void> {
  if (!req.userId) {
    throw createError(401, 'UNAUTHORIZED', 'User not authenticated');
  }

  const transaction = await Transaction.findById(req.params.id);

  if (!transaction) {
    throw createError(404, 'NOT_FOUND', 'Transaction not found');
  }

  // Verify ownership
  if (transaction.userId.toString() !== req.userId) {
    throw createError(403, 'FORBIDDEN', 'You do not have permission to access this transaction');
  }

  const category = await Category.findOne({
    name: transaction.category,
    type: transaction.type,
  }).lean();

  res.json({
    data: {
      ...transaction.toObject(),
      _id: transaction._id?.toString(),
      userId: transaction.userId.toString(),
      categoryDetails: category?.toObject(),
    } as TransactionResponse,
  });
}

export async function updateTransaction(
  req: AuthRequest,
  res: Response<{ data?: TransactionResponse; error?: any }>
): Promise<void> {
  if (!req.userId) {
    throw createError(401, 'UNAUTHORIZED', 'User not authenticated');
  }

  const body = updateTransactionSchema.parse(req.body);

  const transaction = await Transaction.findById(req.params.id);

  if (!transaction) {
    throw createError(404, 'NOT_FOUND', 'Transaction not found');
  }

  // Verify ownership
  if (transaction.userId.toString() !== req.userId) {
    throw createError(403, 'FORBIDDEN', 'You do not have permission to update this transaction');
  }

  // Verify category if changed
  if (body.category || body.type) {
    const type = body.type || transaction.type;
    const categoryName = body.category || transaction.category;
    const category = await Category.findOne({ name: categoryName, type });
    if (!category) {
      throw createError(400, 'INVALID_CATEGORY', 'Invalid category for transaction type');
    }
  }

  // Update fields
  Object.assign(transaction, body);
  await transaction.save();

  const category = await Category.findOne({
    name: transaction.category,
    type: transaction.type,
  }).lean();

  res.json({
    data: {
      ...transaction.toObject(),
      _id: transaction._id?.toString(),
      userId: transaction.userId.toString(),
      categoryDetails: category?.toObject(),
    } as TransactionResponse,
  });
}

export async function deleteTransaction(
  req: AuthRequest,
  res: Response<{ error?: any }>
): Promise<void> {
  if (!req.userId) {
    throw createError(401, 'UNAUTHORIZED', 'User not authenticated');
  }

  const transaction = await Transaction.findById(req.params.id);

  if (!transaction) {
    throw createError(404, 'NOT_FOUND', 'Transaction not found');
  }

  // Verify ownership
  if (transaction.userId.toString() !== req.userId) {
    throw createError(403, 'FORBIDDEN', 'You do not have permission to delete this transaction');
  }

  await Transaction.deleteOne({ _id: req.params.id });

  res.status(204).send();
}

export async function getCategories(
  req: AuthRequest,
  res: Response<{ data?: any[]; error?: any }>
): Promise<void> {
  let categories = await Category.find().sort({ type: 1, name: 1 }).lean();

  // Emergency auto-seed if empty
  if (categories.length === 0) {
    console.log('○ Categories empty in DB, seeding default categories...');
    await Category.insertMany(DEFAULT_CATEGORIES);
    categories = await Category.find().sort({ type: 1, name: 1 }).lean();
    console.log(`✓ Seeded ${categories.length} categories`);
  }

  res.json({
    data: categories.map((c) => ({
      ...c,
      _id: c._id?.toString(),
    })),
  });
}
