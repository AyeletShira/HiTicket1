import mongoose from 'mongoose';

const seatSchema = new mongoose.Schema({
  row: Number,
  number: Number,
});

const hallSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String },
  seats: [seatSchema] ,
  numRows: { type: Number, required: true },
  seatsPerRow: { type: Number, required: true }
});

const Hall = mongoose.model('Hall', hallSchema);
export default Hall;
