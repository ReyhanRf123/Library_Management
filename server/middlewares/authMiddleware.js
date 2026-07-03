const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Member = require('../models/Member');

const protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) {
      return res.status(401).json({ success: false, message: 'Not authorized, no token' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role === 'member') {
      const member = await Member.findById(decoded.id);
      if (!member) {
        return res.status(401).json({ success: false, message: 'Not authorized, member not found' });
      }
      req.user = { ...member.toObject(), role: 'member' };
    } else {
      req.user = await User.findById(decoded.id).select('-password');
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Not authorized, user not found' });
      }
    }

    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ success: false, message: 'Access denied, admin only' });
  }
};

const memberOnly = (req, res, next) => {
  if (req.user && req.user.role === 'member') {
    next();
  } else {
    res.status(403).json({ success: false, message: 'Access denied, members only' });
  }
};

module.exports = { protect, adminOnly , memberOnly };