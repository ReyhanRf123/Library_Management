const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Member = require('../models/Member');

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Coba login sebagai admin/staff (User)
    const user = await User.findOne({ email }).select('+password');
    if (user) {
      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid email or password' });
      }
      const token = generateToken(user._id, user.role);
      return res.json({
        success: true,
        message: 'Login successful',
        data: {
          token,
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
          },
        },
      });
    }

    // 2. Kalau tidak ada di User, coba login sebagai Member (email + NIM)
    const member = await Member.findOne({ email });
    if (member) {
      if (!member.isActive) {
        return res.status(401).json({
          success: false,
          message: 'Your account is inactive. Please contact the library admin.',
        });
      }
      if (member.studentId !== password) {
        return res.status(401).json({ success: false, message: 'Invalid email or student ID' });
      }
      const token = generateToken(member._id, 'member');
      return res.json({
        success: true,
        message: 'Login successful',
        data: {
          token,
          user: {
            _id: member._id,
            name: member.name,
            email: member.email,
            studentId: member.studentId,
            faculty: member.faculty,
            department: member.department,
            role: 'member',
          },
        },
      });
    }

    // 3. Tidak ketemu di keduanya
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getMe = async (req, res) => {
  res.json({ success: true, data: req.user });
};

const createInitialAdmin = async () => {
  try {
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      await User.create({
        name: 'Administrator',
        email: 'admin@library.ac.id',
        password: 'admin123',
        role: 'admin',
      });
      console.log('Initial admin user created: admin@library.ac.id / admin123');
    }
  } catch (error) {
    console.error('Error creating initial admin:', error);
  }
};

module.exports = { login, getMe, createInitialAdmin };