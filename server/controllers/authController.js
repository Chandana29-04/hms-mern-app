// server/controllers/authController.js

const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.registerUser = async (req, res) => {
  const { username, email, password, role } = req.body;

  try {
    // 1. Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // 2. Determine role (sanitize input for security, default to 'Patient')
    const allowedRoles = ['Admin', 'Doctor', 'Receptionist', 'Pharmacist'];
    const finalRole = allowedRoles.includes(role) ? role : 'Patient';

    // 3. Create the user (password hashing happens in the User model pre-save hook)
    const user = await User.create({
      username,
      email,
      password,
      role: finalRole,
    });

    if (user) {
      // 4. Respond with user info and JWT
      res.status(201).json({
        _id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        token: generateToken(user._id, user.role),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    // Check for MongoDB duplicate key error (for unique fields like username/email)
    if (error.code === 11000) {
        return res.status(400).json({ message: 'A user with this email or username already exists.' });
    }
    console.error(error);
    res.status(500).json({ message: 'Server error during registration.' });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
exports.loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1. Find user by email
    const user = await User.findOne({ email });

    // 2. Check if user exists AND if password matches (using the model method)
    if (user && (await user.matchPassword(password))) {
      // 3. Respond with user info and JWT
      res.json({
        _id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        token: generateToken(user._id, user.role),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during login.' });
  }
};