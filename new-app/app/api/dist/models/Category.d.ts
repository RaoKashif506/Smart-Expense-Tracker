import mongoose, { Document } from 'mongoose';
export interface ICategoryDocument extends Document {
    name: string;
    type: 'expense' | 'income';
    icon: string;
    color: string;
    description?: string;
}
export type CategoryDocument = ICategoryDocument;
export declare const Category: mongoose.Model<ICategoryDocument, {}, {}, {}, mongoose.Document<unknown, {}, ICategoryDocument, {}, {}> & ICategoryDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export declare const DEFAULT_CATEGORIES: Partial<CategoryDocument>[];
//# sourceMappingURL=Category.d.ts.map