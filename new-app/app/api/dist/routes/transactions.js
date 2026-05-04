import { Router } from 'express';
import * as transactionController from '../controllers/transactionController.js';
const router = Router();
// Transaction CRUD
router.post('/', transactionController.createTransaction);
router.get('/', transactionController.getTransactions);
router.get('/:id', transactionController.getTransaction);
router.put('/:id', transactionController.updateTransaction);
router.delete('/:id', transactionController.deleteTransaction);
// Categories
router.get('/categories/list', transactionController.getCategories);
export default router;
//# sourceMappingURL=transactions.js.map