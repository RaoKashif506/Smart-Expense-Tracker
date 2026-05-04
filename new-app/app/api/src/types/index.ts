// User types
export interface IUser {
  _id?: string;
  email: string;
  fullName: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}

// Transaction types
export type TransactionType = 'expense' | 'income';

export interface ITransaction {
  _id?: string;
  userId: string;
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  date: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Category types
export interface ICategory {
  _id?: string;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
  description?: string;
}

// API Response types
export interface ApiResponse<T> {
  data?: T;
  message?: string;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

// Auth request/response types
export interface SignupRequest {
  email: string;
  fullName: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    fullName: string;
  };
}

// Transaction request/response types
export interface CreateTransactionRequest {
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  date: string;
  notes?: string;
}

export interface TransactionResponse extends ITransaction {
  categoryDetails?: ICategory;
}

// Dashboard types
export interface DashboardSummary {
  currentBalance: number;
  totalExpenses: number;
  totalIncome: number;
  monthlyExpenses: number;
  monthlyExpenseChangePercent: number;
  monthlyIncome: number;
  monthlyIncomeChangePercent: number;
}

export interface ChartData {
  date: string;
  amount: number;
  category?: string;
}
