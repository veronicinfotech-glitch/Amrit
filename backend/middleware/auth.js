const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const jwt = require('jsonwebtoken');
const db = require('../db/db');

const isProduction = process.env.NODE_ENV === 'production';
let JWT_SECRET = process.env.JWT_SECRET;

// Strict JWT Security: Zero hardcoded fallback. Require explicit configuration.
if (!JWT_SECRET || typeof JWT_SECRET !== 'string' || JWT_SECRET.trim().length < 32) {
  throw new Error('CRITICAL SECURITY ERROR: Application requires a secure JWT_SECRET environment variable of at least 32 characters. Hardcoded fallbacks are prohibited.');
}

const authenticate = (req, res, next) => {
  let token = null;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  // Security requirement: explicitly reject query-string tokens
  if (!token && req.query && req.query.token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication via query-string tokens is prohibited. Use Authorization Bearer header.'
    });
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

    // Platform-wide Veronic administrator vs ordinary center administrator
    // ONLY platform-wide admins (super_admin, veronic_admin) can access multiple tenants
    const isPlatformAdmin = ['super_admin', 'veronic_admin'].includes(user.role);
    req.isPlatformAdmin = isPlatformAdmin;

    // Allow header override for center_id ONLY if user is verified platform-wide administrator
    if (isPlatformAdmin && req.headers['x-center-id']) {
      req.centerId = parseInt(req.headers['x-center-id'], 10);
    } else {
      req.centerId = user.center_id || null;
    }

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
