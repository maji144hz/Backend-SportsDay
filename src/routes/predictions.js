import { Router } from 'express';
import { q } from '../db.js';

const r = Router();

// shortcut: players are just a nickname + random token kept in localStorage; link to users when login is added to predictions
r.post('/players', async (req, res) => {
  const { nickname } = req.body;
  if (typeof nickname !== 'string' || !nickname.trim()) return res.status(400).json({ error: 'nickname required' });
  res.status(201).json((await q('insert into players (nickname) values ($1) returning token, nickname', [nickname.trim()]))[0]);
});

r.post('/predictions', async (req, res) => {
  const { token, match_id, pick } = req.body;
  const rows = await q(
    `insert into predictions (match_id, token, pick)
     select $1::int, $2::uuid, $3::text where exists (select 1 from matches where id = $1::int and predict_open)
     on conflict (match_id, token) do update set pick = excluded.pick returning *`,
    [match_id, token, pick]);
  rows.length ? res.json(rows[0]) : res.status(409).json({ error: 'predictions closed' });
});

r.get('/predictions', async (req, res) =>
  res.json(await q('select match_id, pick from predictions where token = $1::uuid', [req.query.token])));

r.get('/leaderboard', async (req, res) =>
  res.json(await q('select nickname, points from players order by points desc, nickname limit 50')));

export default r;
