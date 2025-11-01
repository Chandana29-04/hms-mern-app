// server/utils/generateToken.js
const jwt = require('jsonwebtoken');

const generateToken = (id, role) => {
  // Signs the token with user ID and role, expiring in 30 days
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: '30d', 
  });
};

module.exports = generateToken;