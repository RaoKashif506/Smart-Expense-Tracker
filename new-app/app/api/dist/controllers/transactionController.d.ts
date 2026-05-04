import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { TransactionResponse } from '../types/index.js';
export declare function createTransaction(req: AuthRequest, res: Response<{
    data?: TransactionResponse;
    error?: any;
}>): Promise<void>;
export declare function getTransactions(req: AuthRequest, res: Response<{
    data?: TransactionResponse[];
    error?: any;
}>): Promise<void>;
export declare function getTransaction(req: AuthRequest, res: Response<{
    data?: TransactionResponse;
    error?: any;
}>): Promise<void>;
export declare function updateTransaction(req: AuthRequest, res: Response<{
    data?: TransactionResponse;
    error?: any;
}>): Promise<void>;
export declare function deleteTransaction(req: AuthRequest, res: Response<{
    error?: any;
}>): Promise<void>;
export declare function getCategories(req: AuthRequest, res: Response<{
    data?: any[];
    error?: any;
}>): Promise<void>;
//# sourceMappingURL=transactionController.d.ts.map