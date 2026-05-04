import { Router } from 'express';
import * as dashboardController from '../controllers/dashboardController.js';
const router = Router();
router.get('/summary', dashboardController.getSummary);
router.get('/chart-data', dashboardController.getChartData);
router.get('/category-breakdown', dashboardController.getCategoryBreakdown);
export default router;
//# sourceMappingURL=dashboard.js.map