const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET || 'your-secret-key', {
    expiresIn: '30d'
  });
};

exports.register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { studentId, firstName, lastName, phoneNumber, email, password, graduationYear, currentYear } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ studentId }, { email }, { phoneNumber }]
    });

    if (existingUser) {
      return res.status(400).json({
        message: 'User with this ID, email or phone number already exists'
      });
    }

    // Determine category based on graduation year
    const currentYearValue = new Date().getFullYear();
    let category = 'undergraduate';
    
    if (graduationYear === currentYearValue) {
      category = 'graduating_class';
    } else if (graduationYear < currentYearValue) {
      category = 'alumni';
    }

    // Create new user
    const user = new User({
      studentId,
      firstName,
      lastName,
      phoneNumber,
      email,
      password,
      graduationYear,
      currentYear,
      category
    });

    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        studentId: user.studentId,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        category: user.category
      }
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error registering user',
      error: error.message
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { studentId, password } = req.body;

    // Find user by student ID
    const user = await User.findOne({ studentId });
    if (!user) {
      return res.status(401).json({
        message: 'Invalid credentials'
      });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        message: 'Invalid credentials'
      });
    }

    // Generate token
    const token = generateToken(user._id);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        studentId: user.studentId,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        category: user.category
      }
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error logging in',
      error: error.message
    });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching profile',
      error: error.message
    });
  }
};