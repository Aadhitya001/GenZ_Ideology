const jwt = require('jsonwebtoken');

function protectAdmin(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized: Missing admin token' });
  }

  const token = authHeader.slice(7).trim();
  try {
    const secret = process.env.JWT_SECRET || 'genz_ideology_dev_secret';
    const decoded = jwt.verify(token, secret);
    if (!decoded || decoded.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: Admin access required' });
    }
    req.admin = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({ message: 'Unauthorized: Invalid or expired token' });
  }
}

module.exports = { protectAdmin };
