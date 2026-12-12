const jwt = require('jsonwebtoken');
const { db } = require('./database');

const JWT_ALGORITHM = process.env.JWT_ALGORITHM || 'HS256';
const ACCESS_TOKEN_EXPIRE_MINUTES = parseInt(process.env.JWT_ACCESS_TOKEN_EXPIRE_MINUTES || '1440', 10);

// Read lazily so a missing secret produces a clear error instead of an obscure jwt failure.
function getSecret() {
  const secret = process.env.JWT_SECRET_KEY;
  if (!secret) throw new Error('JWT_SECRET_KEY is not set');
  return secret;
}

function createAccessToken({ userId, username }) {
  return jwt.sign({ userId, username }, getSecret(), {
    algorithm: JWT_ALGORITHM,
    expiresIn: `${ACCESS_TOKEN_EXPIRE_MINUTES}m`
  });
}

async function verifyToken(token) {
  try {
    const decoded = jwt.verify(token, getSecret(), { algorithms: [JWT_ALGORITHM] });
    const user = await db.getAdminUserByUsername(decoded.username);
    return user && user.is_active ? user : null;
  } catch (error) {
    return null;
  }
}

function getTokenFromRequest(req) {
  const header = req.headers.authorization;
  return header && header.startsWith('Bearer ') ? header.substring(7) : null;
}

async function requireAuth(req, res, next) {
  const token = getTokenFromRequest(req);

  if (!token) {
    return res.status(401).json({ success: false, error: 'No authentication token provided' });
  }

  const user = await verifyToken(token);

  if (!user) {
    return res.status(401).json({ success: false, error: 'Invalid or expired token' });
  }

  req.user = user;
  return next();
}

module.exports = {
  createAccessToken,
  verifyToken,
  getTokenFromRequest,
  requireAuth
};
