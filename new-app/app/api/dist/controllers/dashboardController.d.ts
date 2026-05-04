import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { DashboardSummary, ChartData } from '../types/index.js';
export declare function getSummary(req: AuthRequest, res: Response<{
    data?: DashboardSummary;
    error?: any;
}>): Promise<void>;
export declare function getChartData(req: AuthRequest, res: Response<{
    data?: ChartData[];
    error?: any;
}>): Promise<void>;
export declare function getCategoryBreakdown(req: AuthRequest, res: Response<{
    data?: any[];
    error?: any;
}>): Promise<void>;
//# sourceMappingURL=dashboardController.d.ts.map