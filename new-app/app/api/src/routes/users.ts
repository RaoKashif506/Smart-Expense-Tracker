import { Router, type Router as RouterType } from 'express';
import * as userController from '../controllers/userController';

const router: RouterType = Router();

router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);
router.put('/password', userController.changePassword);

export default router;
