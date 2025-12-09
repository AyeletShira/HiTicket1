import * as authService from '../services/userService.js';
import { generateToken } from '../middleware/token.js';
export const register = async (req, res) => {
  try {
     const result = await authService.registerUser(req.body);
    const token = generateToken({ userId: result.userId, role: result.role });
    result.token = token;
    res.status(201).json({ message: 'User registered successfully', result });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const result = await authService.loginUser(req.body);
    const token = generateToken({ userId: result.userId, role: result.role });
    result.token = token;

    res.status(200).json(result);
  } catch (err) {
    res.status(401).json({ error: err.message });
  }
};
export const getUserNotifications = async (req, res) => {
  try {
 
    const notifications = await authService.getUserNotifications(req.user.userId);
    res.status(200).json({ status: "SUCCESS", data: notifications });
  } catch (err) {
    res.status(500).json({ status: "FAILED", error: err.message });
  }
};

