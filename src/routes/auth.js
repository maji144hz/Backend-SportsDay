import { Router } from 'express';
import { q } from '../db.js';
import { auth, sign } from '../middleware/auth.js';
import { hashPassword, verifyPassword } from '../lib/password.js';

const r = Router();
const ROLES = ['admin', 'referee', 'user'];

const validCreds = ({ username, password }) =>
  typeof username === 'string' && username.trim() && typeof password === 'string' && password.length >= 6;

r.post('/auth/login', async (req, res) => {
  const [u] = await q('select * from users where username = $1', [String(req.body.username ?? '')]);
  if (!u || !verifyPassword(String(req.body.password ?? ''), u.password_hash))
    return res.status(401).json({ error: 'wrong username or password' });
  res.json({ token: sign(u), role: u.role, username: u.username });
});

// public signup always creates a student ("user"); staff accounts come from admin below
r.post('/auth/register', async (req, res) => {
  if (!validCreds(req.body)) return res.status(400).json({ error: 'username and password (6+ chars) required' });
  const [u] = await q(
    "insert into users (username, password_hash, role) values ($1, $2, 'user') returning id, role, username",
    [req.body.username.trim(), hashPassword(req.body.password)]);
  res.status(201).json({ token: sign(u), role: u.role, username: u.username });
});

r.get('/auth/me', auth(), (req, res) => res.json(req.user));

r.get('/users', auth('admin'), async (req, res) =>
  res.json(await q('select id, username, role, created_at from users order by id')));
r.post('/users', auth('admin'), async (req, res) => {
  if (!validCreds(req.body) || !ROLES.includes(req.body.role)) return res.status(400).json({ error: 'bad input' });
  res.status(201).json((await q(
    'insert into users (username, password_hash, role) values ($1, $2, $3) returning id, username, role',
    [req.body.username.trim(), hashPassword(req.body.password), req.body.role]))[0]);
});
r.delete('/users/:id', auth('admin'), async (req, res) => {
  if (String(req.user.id) === req.params.id) return res.status(400).json({ error: 'cannot delete yourself' });
  await q('delete from users where id = $1', [req.params.id]);
  res.status(204).end();
});

export default r;
