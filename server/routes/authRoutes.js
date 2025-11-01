// server/routes/authRoutes.js
const express = require('express');
const { registerUser, loginUser } = require('../controllers/authController');
const router = express.Router();

// Public routes for user onboarding
router.post('/register', registerUser);
router.post('/login', loginUser);

module.exports = router;