export function validateCreateTickets(req, res, next) {
  const { eventId, seats } = req.body;

  if (!eventId) {
    return res.status(400).json({ error: 'חסר eventId' });
  }

  if (!Array.isArray(seats) || seats.length === 0) {
    return res.status(400).json({ error: 'חובה לציין לפחות מושב אחד' });
  }

  for (const seat of seats) {
    if (typeof seat.row !== 'number' || typeof seat.number !== 'number') {
      return res.status(400).json({
        error: 'כל מושב חייב להכיל שדות מספריים: row ו-number'
      });
    }
  }

  next();
}