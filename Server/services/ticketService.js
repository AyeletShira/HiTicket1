import Ticket from '../models/ticketModel.js';
import mongoose from 'mongoose';


export const getAllTickets = async () => {
  try {
    return await Ticket.find().populate('event').populate('user');
  } catch (err) {
    throw new Error('Failed to fetch all tickets: ' + err.message);
  }
};

export const getTicketsForCurrentUser = async (userId) => {
  try {
    return await Ticket.find({ user: userId }).populate('event').populate('user');
  } catch (err) {
    throw new Error('Failed to fetch tickets for current user: ' + err.message);
  }
};

export const createTicket = async (ticketData, userId) => {
  try {
    const newTicket = new Ticket({
      ...ticketData,
      user: userId,
      purchasedAt: new Date()
    });
    return await newTicket.save();
  } catch (err) {
    throw new Error('Failed to create ticket: ' + err.message);
  }
};

export const getTicketsByUserId = async (userId) => {
  try {
    return await Ticket.find({ user: userId }).populate('event').populate('user');
  } catch (err) {
    throw new Error('Failed to fetch tickets for user: ' + err.message);
  }
};

export const updateTicket = async (ticketId, updates) => {
  try {
    const ticket = await Ticket.findByIdAndUpdate(ticketId, updates, { new: true });
    if (!ticket) {
      throw new Error('Ticket not found: ' + ticketId);
    }
    return ticket;
  } catch (err) {
    throw new Error('Failed to update ticket: ' + err.message);
  }
};

export const deleteTicket = async (ticketId) => {
  try {
    const result = await Ticket.findByIdAndDelete(ticketId);
    if (!result) {
      throw new Error('Ticket not found: ' + ticketId);
    }
    return result;
  } catch (err) {
    throw new Error('Failed to delete ticket: ' + err.message);
  }
};

