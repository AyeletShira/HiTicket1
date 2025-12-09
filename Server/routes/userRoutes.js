import express from 'express';
import { authenticateToken, isAdmin } from '../middleware/token.js';
import * as userController from '../controllers/userController.js';
import { validateRegister, validateLogin } from '../middleware/userValidator.js';

const router = express.Router();

router.post('/register', validateRegister, userController.register);
router.post('/login', validateLogin, userController.login);
router.get('/notifications', authenticateToken, userController.getUserNotifications);

export default router;
