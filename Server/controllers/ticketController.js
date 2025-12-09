// controllers/ticketController.js
import * as ticketService from '../services/ticketService.js';
import * as eventService from '../services/eventService.js';
import mongoose from 'mongoose';


export async function getAllTickets(req, res) {
  try {
    const tickets = await ticketService.getAllTickets();
    res.status(200).json(tickets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function getTicketsForCurrentUser(req, res) {
  const userId = req.user;
  try {
    const tickets = await ticketService.getTicketsForCurrentUser(userId);
    res.status(200).json(tickets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function createTickets(req, res) {
  const { eventId, seats } = req.body;
  const identity = req.identity;
  const identityArr = identity.split('-');
  let userId = identityArr[0];
  try {
    const eventSeats = await eventService.getSeatsByEventId(eventId);
    const unauthorizedSeats = seats.filter(requestedSeat => {
      const matchingSeat = eventSeats.find(
        seat =>
          seat.row === requestedSeat.row &&
          seat.number === requestedSeat.number
      );
      return !matchingSeat || (
        matchingSeat.heldBy !== identityArr[0] &&
        matchingSeat.heldBy !== identityArr[1]
      );
    });

    if (unauthorizedSeats.length > 0) {
      return res.status(403).json({
        error: "חלק מהמושבים לא שמורים על ידך",
        unauthorizedSeats,
      });
    }

    const confirmationId = Math.floor(100000 + Math.random() * 900000).toString();

    const createdTickets = [];
    for (const seat of seats) {
      const ticketData = {
        event: eventId,
        seat: {
          row: seat.row,
          number: seat.number
        },
        price: seat.price || 50,
        confirmationId, // ✅
      };
      const newTicket = await ticketService.createTicket(ticketData, userId);
      createdTickets.push(newTicket);
      const targetSeat = eventSeats.find(
        s => s.row === seat.row && s.number === seat.number
      );
      if (targetSeat) {
        targetSeat.isAvailable = false; 
      }
    await eventService.updateSeatsAfterPurchase(eventId, eventSeats);

    }

    res.status(201).json({
      message: 'כרטיסים נרכשו בהצלחה 🎉',
      confirmationId,
      tickets: createdTickets
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function getTicketsByUser(req, res) {
  const userId = req.params.userId;
  try {
    const tickets = await ticketService.getTicketsByUserId(userId);
    res.status(200).json(tickets);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
}

export async function updateTicket(req, res) {
  const ticketId = req.params.id;
  try {
    const updatedTicket = await ticketService.updateTicket(ticketId, req.body);
    res.status(200).json(updatedTicket);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function deleteTicket(req, res) {
  const ticketId = req.params.id;
  try {
    const result = await ticketService.deleteTicket(ticketId);
    res.status(200).json({ message: 'Ticket deleted successfully', result });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}
