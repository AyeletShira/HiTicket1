import * as eventService from '../services/eventService.js';
import Hall from '../models/hallModel.js'; 
import mongoose from 'mongoose';
import UserProfile from '../models/userProfileModel.js';


export async function getApprovedEvents(req, res) {
  try {
    const events = await eventService.getApprovedEvents(req.query);
    res.status(200).json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
export const getAllEvents = async (req, res) => {
  try {
    const events = await eventService.getAllEvents();
    res.status(200).json({ status: 'SUCCESS', data: events });
  } catch (err) {
    res.status(500).json({ status: 'FAILED', error: err.message });
  }
};


export const approveEvent = async (req, res) => {
  try {
    const eventId = req.params.eventId;
    const { price } = req.body;
     if (typeof price !== 'number' || price < 10000 || price > 50000) {
      return res.status(400).json({ status: 'FAILED', error: 'Price must be between 10,000 and 50,000' });
    }
    await eventService.approveEvent(eventId, price);
    res.status(200).json({ status: 'SUCCESS' });
  } catch (err) {
    res.status(500).json({ status: 'FAILED', error: err.message });
  }
};




export const rejectEvent = async (req, res) => {
  try {
    const eventId = req.params.eventId;  

    await eventService.rejectEvent(eventId);

    res.status(200).json({ status: 'SUCCESS' });
  } catch (err) {
    res.status(500).json({ status: 'FAILED', error: err.message });
  }
};


export async function getEventById(req, res) {
  try {
    const event = await eventService.getEventById(req.params.id);
    res.status(200).json(event);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
}

export async function createEvent(req, res) {
  try {
    const hall = await Hall.findById(req.body.hall);
    if (!hall) return res.status(404).json({ error: "Hall not found" });
   

    const seatPrice = Number(req.body.seatPrice);
    if (isNaN(seatPrice) || seatPrice < 0)
      return res.status(400).json({ error: "Invalid seat price" });

    const copiedSeats = hall.seats.map(seat => ({
      row: seat.row,
      number: seat.number,
      price: seatPrice, 
      isAvailable: true,
      heldBy: null,
      heldUntil: null
    }));

    const eventData = {
      title: req.body.title,
      performer: req.body.performer,
      date: req.body.date,
      hall: req.body.hall,
      description: req.body.description,
      imageUrl: req.body.imageUrl,
      creator: new mongoose.Types.ObjectId(req.user.userId),
      seats: copiedSeats,
      isApproved: false
    };
    const newEvent = await eventService.createEvent(eventData);
    res.status(201).json(newEvent);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}


export async function updateEvent(req, res) {
  try {
    const updatedEvent = await eventService.updateEvent(req.params.id, req.body);
    res.status(200).json(updatedEvent);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export const updateSeatsAfterPurchase = async (eventId, updatedSeats) => {
  try {
    const event = await Event.findById(eventId);
    if (!event) throw new Error("Event not found");
    event.seats = updatedSeats;
    await event.save();

    return event;
  } catch (err) {
    throw new Error("Failed to update seats after purchase: " + err.message);
  }
};


export async function deleteEvent(req, res) {
  try {
    const deletedEvent = await eventService.deleteEvent(req.params.id);
    res.status(200).json({ message: 'Event deleted', deletedEvent });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}
export const getSeatsByEventId = async (req, res) => {
  try {
    const seats = await eventService.getSeatsByEventId(req.params.id);
    res.status(200).json(seats);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};

export const holdSeat = async (req, res) => {


  const { id } = req.params;
  const { row, number } = req.body;
  const identity = req.identity;

  try {
    const now = new Date();

    let seats = await eventService.getSeatsByEventId(id);
    let seat = seats.find(s =>
      s.row === row && s.number === number
    );
    if (!seat) throw new Error("Seat not found");
    if (!seat.isAvailable ||seat.heldBy!=null|| (seat.heldUntil && seat.heldUntil > now)) {
      throw new Error("Seat is already taken or held");
    }
    let leftSeat = seats.find(s =>
      s.row === row && s.number === number + 1
    );
    let rightSeat = seats.find(s =>
      s.row === row && s.number === number - 1
    );
    if (leftSeat && !leftSeat.heldBy) {
      checkSeatIsLonely(seats, leftSeat, "LEFT");
    }
    if (rightSeat) {
      checkSeatIsLonely(seats, rightSeat, "RIGHT");

    }
    const heldSeat = await eventService.holdSeat(id, seat, identity);
    res.status(200).json({ message: 'Seat held succesfully', heldSeat });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const holdSeats = async (req, res) => {
  const { id } = req.params;
  const { seats } = req.body;
  const identity = req.identity;

  try {
    const allSeats = await eventService.getSeatsByEventId(id);

    let updatedSeats = allSeats.map(seat => {
      const match = seats.find(s => s.row === seat.row && s.number === seat.number);
      if (match) {
        return {
          ...seat,
          heldBy: identity,
          heldUntil: new Date(Date.now() + 10 * 60 * 1000),
        };
      }
      return seat;
    });
    let seatsToInsert = [...seats];

    for (const s of seats) {
      const target = updatedSeats.find(seat => seat.row === s.row && seat.number === s.number);
      try {
        checkSeatIsLonely(updatedSeats, target);
      } catch (e) {
 
        const neighbors = [
          { row: s.row, number: s.number - 1 },
          { row: s.row, number: s.number + 1 }
        ];

        for (const neighbor of neighbors) {
          const isInSeatsToInsert = seatsToInsert.find(seat =>
            seat.row === neighbor.row && seat.number === neighbor.number
          );
          if (isInSeatsToInsert) {
            seatsToInsert = seatsToInsert.filter(seat =>
              !(seat.row === neighbor.row && seat.number === neighbor.number)
            );
            break; 
          }
        }
      }
    }

    updatedSeats = allSeats.map(seat => {
      const match = seatsToInsert.find(s => s.row === seat.row && s.number === seat.number);
      if (match) {
        return {
          ...seat,
          heldBy: identity,
          heldUntil: new Date(Date.now() + 10 * 60 * 1000),
        };
      }
      return seat;
    });

    const heldSeats = await eventService.holdSeats(id, updatedSeats);
    res.status(200).json({
      message: 'Seats held successfully',
      heldSeats,
      removedSeats: seats.filter(s =>
        !seatsToInsert.some(si => si.row === s.row && si.number === s.number)
      )
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const unholdSeat = async (req, res) => {
  const { id } = req.params;
  const { row, number } = req.body;
  const identity = req.identity;

  try {
       let seats = await eventService.getSeatsByEventId(id);
    let seat = seats.find(s =>
      s.row === row && s.number === number
    );
    checkSeatIsLonely(seats,seat)
    const unheldSeat = await eventService.unholdSeat(id, seat, identity);
    res.status(200).json({ message: 'Seat unheld succesfully', unheldSeat });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const checkSeatIsLonely = (seats, seat, side = "NONE") => {
  const rowSeats = seats.filter(s => s.row === seat.row);
  const sorted = rowSeats.sort((a, b) => a.number - b.number);
  const seatIndex = seat.number - 1;

  const left = sorted[seatIndex + 1];
  const right = sorted[seatIndex - 1];

  const leftIsAvailable = left && !left.heldBy;

  const rightIsAvailable = right && !right.heldBy;
  switch (side) {
    case "LEFT":
      if (!leftIsAvailable && rightIsAvailable) {
        throw new Error("Cannot leave a single seat alone on the left");
      }
      break;
    case "RIGHT":
      if (!rightIsAvailable && leftIsAvailable) {
        throw new Error("Cannot leave a single seat alone on the right");
      }
      break;
    default:
      if (!leftIsAvailable && !rightIsAvailable) {
        throw new Error("Cannot leave a single seat alone on both sides");
      }
      break;
  }
}

export const markPaymentDone = async (req, res) => {
  
  const { eventId } = req.params;
  const userId = req.user.userId;

  try {
    
    const event = await eventService.markPaymentDone(eventId, userId);
    res.status(200).json({ status: "SUCCESS", data: event });
  } catch (err) {
    res.status(400).json({ status: "ERROR", error: err.message });
  }
};
