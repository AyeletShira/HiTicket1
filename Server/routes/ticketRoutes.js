// routes/ticketRoutes.js

import express from 'express';
import * as ticketController from '../controllers/ticketController.js';
import { authenticateToken, isAdmin, requireIdentityApplyTwice } from '../middleware/token.js';
import { validateCreateTickets } from '../middleware/ticketValidator.js';

const router = express.Router();

router.get('/my', authenticateToken, ticketController.getTicketsForCurrentUser);
router.post('/', requireIdentityApplyTwice, validateCreateTickets, ticketController.createTickets);

router.get('/', authenticateToken, isAdmin, ticketController.getAllTickets);
router.get('/user/:userId', authenticateToken, isAdmin, ticketController.getTicketsByUser);

export default router;