import jwt from 'jsonwebtoken';
export async function authMiddleware(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({
                error: {
                    code: 'MISSING_TOKEN',
                    message: 'Authorization token is required',
                },
            });
            return;
        }
        const token = authHeader.slice(7);
        const secret = process.env.JWT_SECRET || 'your-secret-key';
        const decoded = jwt.verify(token, secret);
        req.userId = decoded.userId;
        req.user = {
            id: decoded.userId,
            email: decoded.email,
        };
        next();
    }
    catch (error) {
        console.error('Auth middleware error:', error);
        if (error instanceof jwt.TokenExpiredError) {
            res.status(401).json({
                error: {
                    code: 'TOKEN_EXPIRED',
                    message: 'Authorization token has expired',
                },
            });
            return;
        }
        if (error instanceof jwt.JsonWebTokenError) {
            res.status(401).json({
                error: {
                    code: 'INVALID_TOKEN',
                    message: 'Invalid authorization token',
                },
            });
            return;
        }
        res.status(401).json({
            error: {
                code: 'AUTH_ERROR',
                message: 'Authentication failed',
            },
        });
    }
}
//# sourceMappingURL=auth.js.map