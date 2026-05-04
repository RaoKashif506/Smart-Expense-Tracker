import { Router, type Router as RouterType } from 'express';
import * as dashboardController from '../controllers/dashboardController';

const router: RouterType = Router();

router.get('/summary', dashboardController.getSummary);
router.get('/chart-data', dashboardController.getChartData);
router.get('/category-breakdown', dashboardController.getCategoryBreakdown);

export default router;
