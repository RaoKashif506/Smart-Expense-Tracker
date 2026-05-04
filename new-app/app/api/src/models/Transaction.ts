import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ITransactionDocument extends Document {
  userId: Types.ObjectId;
  type: 'expense' | 'income';
  amount: number;
  category: string;
  description: string;
  date: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type TransactionDocument = ITransactionDocument;

const transactionSchema = new Schema<TransactionDocument>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
      index: true,
    },
    type: {
      type: String,
      enum: ['expense', 'income'],
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },
    category: {
      type: String,
      required: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    date: {
      type: Date,
      required: true,
      index: true,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient filtering
transactionSchema.index({ userId: 1, date: -1 });
transactionSchema.index({ userId: 1, type: 1, date: -1 });
transactionSchema.index({ userId: 1, category: 1, date: -1 });

export const Transaction = mongoose.models.Transaction || mongoose.model<TransactionDocument>(
  'Transaction',
  transactionSchema
);
