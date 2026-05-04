import mongoose, { Schema, Document } from 'mongoose';

export interface ICategoryDocument extends Document {
  name: string;
  type: 'expense' | 'income';
  icon: string;
  color: string;
  description?: string;
}

export type CategoryDocument = ICategoryDocument;

const categorySchema = new Schema<CategoryDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['expense', 'income'],
      required: true,
      index: true,
    },
    icon: {
      type: String,
      required: true,
    },
    color: {
      type: String,
      required: true,
    },
    description: String,
  },
  {
    timestamps: false,
  }
);

categorySchema.index({ name: 1, type: 1 }, { unique: true });

export const Category = mongoose.models.Category || mongoose.model<CategoryDocument>(
  'Category',
  categorySchema
);

// Default categories
export const DEFAULT_CATEGORIES: Partial<CategoryDocument>[] = [
  // Expense categories
  { name: 'Food', type: 'expense', icon: 'utensils', color: '#FF6B6B', description: 'Food and dining' },
  { name: 'Transport', type: 'expense', icon: 'car', color: '#4ECDC4', description: 'Transportation and fuel' },
  { name: 'Shopping', type: 'expense', icon: 'shopping-bag', color: '#FFE66D', description: 'Retail and shopping' },
  { name: 'Entertainment', type: 'expense', icon: 'play-circle', color: '#95E1D3', description: 'Entertainment and leisure' },
  { name: 'Bills', type: 'expense', icon: 'file-text', color: '#F38181', description: 'Bills and utilities' },
  { name: 'Health', type: 'expense', icon: 'heart', color: '#AA96DA', description: 'Health and medical' },
  { name: 'Education', type: 'expense', icon: 'book', color: '#FCBAD3', description: 'Education and courses' },
  { name: 'Other', type: 'expense', icon: 'more-horizontal', color: '#A8E6CF', description: 'Other expenses' },

  // Income categories
  { name: 'Salary', type: 'income', icon: 'briefcase', color: '#6BCB77', description: 'Salary and wages' },
  { name: 'Freelance', type: 'income', icon: 'laptop', color: '#4D96FF', description: 'Freelance and side work' },
  { name: 'Investment', type: 'income', icon: 'trending-up', color: '#FFD93D', description: 'Investment returns' },
  { name: 'Gift', type: 'income', icon: 'gift', color: '#FF6B9D', description: 'Gifts and bonuses' },
  { name: 'Other', type: 'income', icon: 'more-horizontal', color: '#A8E6CF', description: 'Other income' },
];
