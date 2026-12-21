import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'dev-secret';
if (!process.env.JWT_SECRET) console.warn('JWT_SECRET not set, using a dev secret (never in production)');

export const sign = (user) => jwt.sign({ id: user.id, role: user.role }, SECRET, { expiresIn: '12h' });

// auth('admin', 'referee') = logged in with one of these roles
export const auth = (...roles) => (req, res, next) => {
  let user;
  try {
    user = jwt.verify((req.get('authorization') || '').replace(/^Bearer /, ''), SECRET);
  } catch {
    return res.status(401).json({ error: 'login required' });
  }
  if (roles.length && !roles.includes(user.role)) return res.status(403).json({ error: 'forbidden' });
  req.user = user;
  next();
};
