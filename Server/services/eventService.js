import Event from '../models/eventModel.js';
import UserProfile from '../models/userProfileModel.js';



export const getApprovedEvents = async (query) => {
  try {
    const lastId = query.lastId;
    const baseQuery = { isApproved: true, isPaymentDone: true }; // ✅ רק מאושרים

    if (lastId) {
      baseQuery._id = { $gt: lastId };
    }

    const events = await Event.find(baseQuery)
      .sort({ _id: 1 })
      .limit(8)
      .select('title hall date description')
      .populate({ path: 'hall', select: '-_id name location' });

    return events;
  } catch (err) {
    throw new Error('Failed to fetch approved events: ' + err.message);
  }
};

export const getAllEvents = async () => {
  try {
    return await Event.find().sort({ date: 1 });
  } catch (err) {
    throw new Error('Failed to fetch all events: ' + err.message);
  }
};


export const approveEvent = async (eventId,price) => {
  try {
    const event = await Event.findByIdAndUpdate(
      eventId,
      { isApproved: true, eventPrice: price }, // שמירת מחיר חדש
      { new: true }
    );
    if (!event) throw new Error('Event not found');

    // משנה את התפקיד של יוצר האירוע ל־eventManager
    await UserProfile.findByIdAndUpdate(event.creator, {
      role: 'eventManager'
    });

    // שולח התראה למי שיצר את האירוע
    await UserProfile.findByIdAndUpdate(event.creator, {
      $push: {
        notifications: {
          message: `בקשת האירוע "${event.title}" אושרה, אנא בצע תשלום לאישור סופי.`,
          eventId: event._id,
          type: 'eventUpdate',
          read: false,
          createdAt: new Date()
        }
      }
    });

    // מעדכן את ההתראה של המנהלים ל־read: true
    await UserProfile.updateMany(
      {
        role: 'admin',
        'notifications.eventId': event._id,
        'notifications.type': 'approvalRequest'
      },
      {
        $set: {
          'notifications.$[elem].read': true
        }
      },
      {
        arrayFilters: [
          { 'elem.eventId': event._id, 'elem.type': 'approvalRequest' }
        ]
      }
    );

    return event;
  } catch (err) {
    throw new Error('Failed to approve event: ' + err.message);
  }
};

export async function rejectEvent(eventId) {
  // טוענים את האירוע
  const event = await Event.findById(eventId);
  if (!event) throw new Error('Event not found');

  // מעדכנים את היוצר עם ההודעה על דחייה
  await UserProfile.findByIdAndUpdate(event.creator, {
    $push: {
      notifications: {
        message: `האירוע "${event.title}" נדחה ולא פורסם ❌`,
        type: 'general',
        eventId: event._id,
        read: false,
        createdAt: new Date()
      }
    }
  });

  // מוצאים את כל המנהלים (role: 'admin')
  const admins = await UserProfile.find({ role: 'admin' });

  // עבור כל מנהל, מעדכנים הודעות מסוג approvalRequest שקשורות לאירוע הזה לסמן כ-read:true
  for (const admin of admins) {
    await UserProfile.updateOne(
      { _id: admin._id },
      {
        $set: { 'notifications.$[elem].read': true }
      },
      {
        arrayFilters: [
          { 'elem.eventId': event._id, 'elem.type': 'approvalRequest', 'elem.read': false }
        ]
      }
    );
  }
}

export const getEventById = async (_id) => {
  try {
    const event = await Event.findById(_id)
      .populate({ path: 'creator', select: 'fullName email' }) // רק שדות בסיסיים
      .populate({ path: 'hall', select: 'name location' });

    if (!event) {
      throw new Error('Event not found: ' + _id);
    }

    return event;
  } catch (err) {
    throw new Error('Failed to fetch event: ' + err.message);
  }
};

export const createEvent = async (eventData) => {
  try {
    const event = new Event(eventData);
    await event.save();

    const creator = await UserProfile.findById(event.creator).select("fullName email");

    await UserProfile.updateMany(
      { role: 'admin' },
      {
        $push: {
          notifications: {
            message: `אירוע חדש ממתין לאישור: ${event.title}, ${event.date.toLocaleDateString('he-IL')}, ${event.description}, ${creator?.fullName} (${creator?.email})`,
            type: 'approvalRequest',
            eventId: event._id,
            read: false,
            createdAt: new Date()
          }
        }
      }
    );

    return event;
  } catch (err) {
    throw new Error("Failed to create event: " + err.message);
  }
};

export const updateEvent = async (id, updatedData) => {
  try {
    const updated = await Event.findByIdAndUpdate(id, updatedData, { new: true });
    if (!updated) {
      throw new Error('Event not found');
    }
    return updated;
  } catch (err) {
    throw new Error('Failed to update event: ' + err.message);
  }
};

export const deleteEvent = async (id) => {
  try {
    const deleted = await Event.findByIdAndDelete(id);
    if (!deleted) {
      throw new Error('Event not found');
    }
    return deleted;
  } catch (err) {
    throw new Error('Failed to delete event: ' + err.message);
  }
};
export const getSeatsByEventId = async (eventId) => {
  try {
    const event = await Event.findById(eventId).select('seats').lean();
    if (!event) {
      throw new Error('Event not found: ' + eventId);
    }
    return event.seats; // ⬅️ זה מחזיר מערך בלבד
  } catch (err) {
    throw new Error('Failed to fetch seats for event: ' + err.message);
  }
};

export async function holdSeat(eventId, seat, identity) {
  const event = await Event.findById(eventId);
  if (!event) throw new Error("Event not found");


  const targetSeat = event.seats.find(s => s.row === seat.row && s.number === seat.number);
  if (!targetSeat) throw new Error("Seat not found in event");

  targetSeat.heldBy = identity;
  targetSeat.heldUntil = new Date(Date.now() + 10 * 60 * 1000);

  await event.save();

  return targetSeat;
}

export async function unholdSeat(eventId, seat, identity) {
  const event = await Event.findById(eventId);
  if (!event) throw new Error("Event not found");
  const targetSeat = event.seats.find(s => s.row === seat.row && s.number === seat.number);
  if (!targetSeat) throw new Error("Seat not found in event");

  targetSeat.heldBy = null;
  targetSeat.heldUntil = null;

  await event.save();

  return targetSeat;
}

export async function holdSeats(eventId, updatedSeats) {
  const event = await Event.findById(eventId);
  if (!event) throw new Error("Event not found");

  event.seats = updatedSeats;
  await event.save();

  const heldSeats = updatedSeats.filter(s => s.heldBy);
  return heldSeats;
}

export const markPaymentDone = async (eventId, userId) => {
  const event = await Event.findById(eventId);
  if (!event) throw new Error("אירוע לא נמצא");

  if (event.creator.toString() !== userId.toString()) {
    throw new Error("אין לך הרשאה לבצע תשלום עבור אירוע זה");
  }

  event.isPaymentDone = true;
  await event.save();

  await UserProfile.updateOne(
    { _id: userId, "notifications.eventId": eventId },
    {
      $set: {
        "notifications.$.read": true
      }
    }
  );

  return event;
};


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