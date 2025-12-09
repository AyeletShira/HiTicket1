import mongoose from 'mongoose';

const seatSchema = new mongoose.Schema({
  row: Number,
  number: Number,
  isAvailable: { type: Boolean, default: true },
  price: { type: Number, required: true }, // מחיר הכיסא באירוע הזה
  heldBy: { type: String, default: null }, // מזהה זמני או קבוע של מי ששומר את המושב
  heldUntil: { type: Date, default: null } // תאריך תפוגה של ההחזקה
});

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true }, 
  performer: { type: String }, 
  date: { type: Date, required: true },
  hall: { type: mongoose.Schema.Types.ObjectId, ref: 'Hall', required: true },
  seats: [seatSchema],
  description: { type: String },
  imageUrl: { type: String }, 
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'UserProfile', required: true },
  isApproved: {type: Boolean, default: false },
  isPaymentDone: { type: Boolean, default: false },
  eventPrice: { type: Number, default: null }
});

const Event = mongoose.model('Event', eventSchema);
export default Event;
