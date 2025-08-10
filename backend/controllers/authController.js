const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const validator = require("validator");

exports.register = async (req, res) => {
  const { name, email, password, role, institute, department } = req.body;

  // ✅ Input validation
  if (!name || !email || !password || !role || !institute) {
    return res.status(400).json({ msg: 'All fields are required' });
  }

  if (!validator.isEmail(email)) {
    return res.status(400).json({ msg: 'Invalid email format' });
  }

  if (password.length < 6) {
    return res.status(400).json({ msg: 'Password must be at least 6 characters' });
  }
   if ((role === 'student' || role === 'professor') && (!department || department.trim() === '')) {
    return res.status(400).json({ msg: 'Department is required for student and professor roles' });
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ msg: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role,
      institute,
      department: department || ""  // Optional field
    });

    await newUser.save();

    res.status(201).json({ msg: 'Registration successful' });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Server error' });
  }
};

exports.login = async (req, res) => {
  const { email, password} = req.body;

  // ✅ Basic input check
  if (!email || !password) {
    return res.status(400).json({ msg: 'Email and password are required' });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'User not found' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Incorrect password' });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        institute: user.institute,
        department: user.department || ""
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Server error' });
  }
};
