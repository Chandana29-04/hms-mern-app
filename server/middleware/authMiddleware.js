// server/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');

// 1. Protection Middleware: Verify JWT and attach user info to request
const protect = (req, res, next) => {
  let token;

  // Check for 'Bearer <token>' in the Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];

      // Decode the token using the secret key
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // decoded payload contains { id, role }
      req.user = decoded; 
      next(); // Proceed to the next middleware or controller
      
    } catch (error) {
      console.error(error);
      return res.status(401).json({ message: 'Not authorized, token failed or expired' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }
};

// 2. Authorization Middleware: Check if the user's role matches one of the allowed roles
const authorize = (...roles) => {
    // Returns an Express middleware function
    return (req, res, next) => {
        // req.user is populated by the 'protect' middleware
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ 
                message: `🚫 Access denied. Role '${req.user.role}' cannot access this resource.` 
            });
        }
        next(); // User has the correct role, proceed
    };
};

module.exports = { protect, authorize };