// יצירת אירוע חדש
export function validateCreateEvent(req, res, next) {
  const { title, date, hall, seatPrice } = req.body;

  const missingFields = [];
  if (title === undefined)      missingFields.push('title');
  if (date === undefined)       missingFields.push('date');
  if (hall === undefined)       missingFields.push('hall');
  if (seatPrice === undefined)  missingFields.push('seatPrice');

  if (missingFields.length > 0) {
    return res.status(400).json({ error: `Missing required fields: ${missingFields.join(', ')}` });
  }

  const parsedSeatPrice = Number(seatPrice);
  if (isNaN(parsedSeatPrice) || parsedSeatPrice < 0) {
    return res.status(400).json({ error: "seatPrice must be a positive number" });
  }

  next();
}

export function validateApproveEvent(req, res, next) {
  const { price } = req.body;

  if (price === undefined) {
    return res.status(400).json({ error: 'Missing required field: price' });
  }

  if (typeof price !== 'number' || price < 10000 || price > 50000) {
    return res.status(400).json({ error: 'price must be a number between 10,000 and 50,000' });
  }

  next();
}

export function validateHoldSeat(req, res, next) {
  const { row, number } = req.body;

  const missing = [];
  if (row === undefined)    missing.push('row');
  if (number === undefined) missing.push('number');

  if (missing.length > 0) {
    return res.status(400).json({ error: `Missing required fields: ${missing.join(', ')}` });
  }

  if (typeof row !== 'number' || typeof number !== 'number') {
    return res.status(400).json({ error: 'row and number must be numbers' });
  }

  next();
}

export function validateHoldSeats(req, res, next) {
  const { seats } = req.body;

  if (!Array.isArray(seats) || seats.length === 0) {
    return res.status(400).json({ error: 'seats must be a non-empty array' });
  }

  const invalid = seats.filter(seat =>
    seat.row === undefined || seat.number === undefined ||
    typeof seat.row !== 'number' || typeof seat.number !== 'number'
  );

  if (invalid.length > 0) {
    return res.status(400).json({ error: 'Each seat must have numeric row and number' });
  }

  next();
}

// ביטול החזקה
export function validateUnholdSeat(req, res, next) {
  const { row, number } = req.body;

  if (row === undefined || number === undefined) {
    return res.status(400).json({ error: 'Missing required fields: row, number' });
  }

  if (typeof row !== 'number' || typeof number !== 'number') {
    return res.status(400).json({ error: 'row and number must be numbers' });
  }

  next();
}

// עדכון אירוע
export function validateUpdateEvent(req, res, next) {
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({ error: 'No data provided for update' });
  }

  next();
}
