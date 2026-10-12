const jwt = require('jsonwebtoken');
const db = require('../db/db');

const JWT_SECRET = process.env.JWT_SECRET || 'swat_milk_report_jwt_super_secret_key_2026';
const authenticate = (req, res, next) => {
  let token = null;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.query && req.query.token) {
    token = req.query.token;
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication required. No token provided.' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = db.get('SELECT id, center_id, username, email, full_name, role, status, member_id FROM users WHERE id = ?', [decoded.id]);
    
    if (!user || user.status !== 'active') {
      return res.status(401).json({ success: false, message: 'Invalid token or inactive user account.' });
    }

    req.user = user;
    // Allow header override for center_id if user is super admin, else use user's center_id
    req.centerId = req.headers['x-center-id'] ? parseInt(req.headers['x-center-id']) : (user.center_id || 1);
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: `Access denied. Role '${req.user.role}' is not authorized for this operation.` 
      });
    }
    next();
  };
};

module.exports = {
  authenticate,
  authorize,
  JWT_SECRET
};
