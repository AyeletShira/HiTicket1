import express from 'express';
import * as eventController from '../controllers/eventController.js';
import { authenticateToken, isAdmin, isEventManager, requireIdentity } from '../middleware/token.js';
import {
  validateCreateEvent,
  validateApproveEvent,
  validateHoldSeat,
  validateHoldSeats,
  validateUnholdSeat,
  validateUpdateEvent
} from '../middleware/eventValidator.js';

const router = express.Router();

router.post('/add', authenticateToken, validateCreateEvent, eventController.createEvent);
router.get('/', eventController.getApprovedEvents);
router.get('/all', authenticateToken, isAdmin, eventController.getAllEvents);

router.put('/paymentDone/:eventId', authenticateToken,isEventManager, eventController.markPaymentDone);

router.put('/approve/:eventId', authenticateToken, isAdmin, validateApproveEvent, eventController.approveEvent);
router.delete('/reject/:eventId', authenticateToken, isAdmin, eventController.rejectEvent);

router.get('/:id/seats', eventController.getSeatsByEventId);
router.get('/:id', eventController.getEventById);

router.put('/:id/hold-seat', requireIdentity, validateHoldSeat, eventController.holdSeat);
router.put('/:id/hold-seats', requireIdentity, validateHoldSeats, eventController.holdSeats);
router.put('/:id/unhold-seat', requireIdentity, validateUnholdSeat, eventController.unholdSeat);
router.put('/update/:id', authenticateToken, isAdmin, validateUpdateEvent, eventController.updateEvent);
router.delete('/delete/:id', authenticateToken, isAdmin, eventController.deleteEvent);

export default router;
