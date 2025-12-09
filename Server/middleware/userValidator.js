export function validateRegister(req, res, next) {
  const { fullName, email, password, role } = req.body;

  if (!fullName || typeof fullName !== 'string' || fullName.trim().length < 2) {
    return res.status(400).json({ error: 'שם מלא נדרש ואמור להכיל לפחות 2 תווים' });
  }

  if (!email || typeof email !== 'string' || !/^[\w.-]+@[a-zA-Z\d.-]+\.[a-zA-Z]{2,}$/.test(email)) {
    return res.status(400).json({ error: 'אימייל לא תקין או חסר' });
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ error: 'סיסמה נדרשת באורך של לפחות 6 תווים' });
  }

  const validRoles = ['admin', 'eventManager', 'client'];
  if (role && !validRoles.includes(role)) {
    return res.status(400).json({ error: 'תפקיד לא חוקי' });
  }

  next();
}

export function validateLogin(req, res, next) {
  const { email, password } = req.body;

  if (!email || typeof email !== 'string') {
    return res.status(400).json({ error: 'יש לספק אימייל' });
  }

  if (!password || typeof password !== 'string') {
    return res.status(400).json({ error: 'יש לספק סיסמה' });
  }

  next();
}
