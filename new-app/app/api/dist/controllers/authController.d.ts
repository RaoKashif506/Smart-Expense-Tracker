import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { AuthResponse } from '../types/index.js';
export declare function signup(req: AuthRequest, res: Response<{
    data?: AuthResponse;
    error?: any;
}>): Promise<void>;
export declare function login(req: AuthRequest, res: Response<{
    data?: AuthResponse;
    error?: any;
}>): Promise<void>;
export declare function me(req: AuthRequest, res: Response<{
    data?: any;
    error?: any;
}>): Promise<void>;
//# sourceMappingURL=authController.d.ts.map