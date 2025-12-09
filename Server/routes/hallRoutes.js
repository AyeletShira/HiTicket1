import express from 'express';
import * as hallController from '../controllers/hallController.js';
import { authenticateToken, isAdmin } from '../middleware/token.js';

const router = express.Router();

router.get('/', authenticateToken, hallController.getAllHalls);
router.get('/getNames', hallController.getHallNames);
router.get('/:id/size', hallController.getSizeHallById);

router.put('/:id', authenticateToken, isAdmin, hallController.updateHall);
router.delete('/:id', authenticateToken, isAdmin, hallController.deleteHall);

export default router;
