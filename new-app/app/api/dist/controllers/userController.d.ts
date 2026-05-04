import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
export declare function getProfile(req: AuthRequest, res: Response<{
    data?: any;
    error?: any;
}>): Promise<void>;
export declare function updateProfile(req: AuthRequest, res: Response<{
    data?: any;
    error?: any;
}>): Promise<void>;
export declare function changePassword(req: AuthRequest, res: Response<{
    data?: any;
    error?: any;
}>): Promise<void>;
//# sourceMappingURL=userController.d.ts.map