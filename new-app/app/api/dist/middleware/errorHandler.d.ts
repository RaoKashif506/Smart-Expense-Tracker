import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
export interface ApiError extends Error {
    statusCode?: number;
    code?: string;
}
export declare function errorHandler(error: ApiError | ZodError | Error, req: Request, res: Response, next: NextFunction): void;
export declare function createError(statusCode: number, code: string, message: string): ApiError;
//# sourceMappingURL=errorHandler.d.ts.map