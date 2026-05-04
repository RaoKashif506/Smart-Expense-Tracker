import mongoose, { Document, Types } from 'mongoose';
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
export declare const Transaction: mongoose.Model<ITransactionDocument, {}, {}, {}, mongoose.Document<unknown, {}, ITransactionDocument, {}, {}> & ITransactionDocument & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Transaction.d.ts.map