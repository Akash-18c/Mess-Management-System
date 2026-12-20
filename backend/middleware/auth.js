const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Check sessionVersion to support force-logout
    const dbUser = await User.findById(decoded.id).select('role name isActive sessionVersion').lean();
    if (!dbUser || !dbUser.isActive) return res.status(401).json({ message: 'Session expired' });
    if ((decoded.sv ?? 0) !== (dbUser.sessionVersion ?? 0)) return res.status(401).json({ message: 'Session expired' });
    req.user = { _id: decoded.id, role: dbUser.role, name: dbUser.name, isActive: true };
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
};

const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' });
  next();
};

module.exports = { auth, requireRole };
