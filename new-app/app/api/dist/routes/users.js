import { Router } from 'express';
import * as userController from '../controllers/userController.js';
const router = Router();
router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);
router.put('/password', userController.changePassword);
export default router;
//# sourceMappingURL=users.js.map