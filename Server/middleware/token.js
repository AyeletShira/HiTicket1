
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';


dotenv.config();

const SECRET_KEY = process.env.JWT_SECRET || 'your_fallback_secret';

export function generateToken(payload) {

  return jwt.sign(payload, SECRET_KEY, { expiresIn: '5h' });
}

export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ success: false, message: 'Access token is missing' });
  }

  jwt.verify(token, SECRET_KEY, (err, decodedToken) => {
    if (err) {
      return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }
    req.user = decodedToken;

    next();
  });
}

export function isAdmin(req, res, next) {

  if (req.user.role == 'admin') {
   
    return next();
  }
else{
  return res.status(403).json({ success: false, message: 'Admin access required' });

}
}
export function isEventManager(req, res, next) {
  if (req.user.role === 'eventManager') {
    return next();
  }

  if (req.user.role === 'admin') {
    return next();
  }

  return res.status(403).json({ success: false, message: 'eventManager access required' });
}


export function requireIdentity(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  const sessionId = req.headers['x-session-id'];

  if (token) {
    jwt.verify(token, SECRET_KEY, (err, decodedToken) => {
      if (err) {
        if (sessionId) {
          req.identity = sessionId;
          req.identityType = 'session';
          next();
        } else {
          return res.status(401).json({ success: false, message: 'No token or session ID provided' });
        }
      }
      else {
        req.identity = decodedToken.userId;
        req.identityType = 'user';
        next();
      }

    });
  } else if (sessionId) {
    req.identity = sessionId;
    req.identityType = 'session';
    next();
  } else {
    return res.status(401).json({ success: false, message: 'No token or session ID provided' });
  }
}

export function requireIdentityApplyTwice(req, res, next) {
  const authHeader = req.headers['authorization'] || '';
  const sessionId = req.headers['x-session-id'] || null;

  const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (token) {
    jwt.verify(token, SECRET_KEY, (err, decodedToken) => {
      if (!err && decodedToken?.userId) {
        req.identity = decodedToken.userId;
        if (sessionId) {
          req.identity = `${req.identity}-${sessionId}`;
        }
        next();
      } else {
        return res.status(401).json({ success: false, message: 'Invalid token' });
      }
    });
  } else {
    return res.status(401).json({ success: false, message: 'No token or session ID provided' });
  }
}
