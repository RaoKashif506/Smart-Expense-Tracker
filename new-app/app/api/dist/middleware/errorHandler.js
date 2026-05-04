import { ZodError } from 'zod';
export function errorHandler(error, req, res, next) {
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
        const apiError = error;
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
export function createError(statusCode, code, message) {
    const error = new Error(message);
    error.statusCode = statusCode;
    error.code = code;
    return error;
}
//# sourceMappingURL=errorHandler.js.map