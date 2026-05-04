import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export interface ApiError extends Error {
  statusCode?: number;
  code?: string;
}

export function errorHandler(
  error: ApiError | ZodError | Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  console.error('[Error]', error);

  if (error instanceof ZodError) {
    res.status(422).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request validation failed',
        details: error.errors.map((e) => ({
          path: e.path.join('.'),
          message: e.message,
        })),
      },
    });
    return;
  }

  if (error instanceof Error && 'statusCode' in error) {
    const apiError = error as ApiError;
    res.status(apiError.statusCode || 500).json({
      error: {
        code: apiError.code || 'ERROR',
        message: apiError.message,
      },
    });
    return;
  }

  // Default error
  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred',
    },
  });
}

export function createError(
  statusCode: number,
  code: string,
  message: string
): ApiError {
  const error = new Error(message) as ApiError;
  error.statusCode = statusCode;
  error.code = code;
  return error;
}
