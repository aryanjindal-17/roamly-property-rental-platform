import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.roamly_token;
    if (!token) return res.status(401).json({ message: 'Please log in to continue.' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('_id name email favorites');
    if (!user) return res.status(401).json({ message: 'Account not found. Please log in again.' });

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: 'Your session has expired. Please log in again.' });
  }
}
