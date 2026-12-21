import { Router } from 'express';
import { q, tx } from '../db.js';
import { auth } from '../middleware/auth.js';
import { crud } from '../lib/crud.js';
import { winnerOf } from '../lib/logic.js';

const r = Router();
const staff = auth('admin', 'referee');
const PREDICT_POINTS = 10;

r.get('/matches', async (req, res) => {
  const where = [];
  const params = [];
  const add = (sql, v) => { params.push(v); where.push(sql.replaceAll('?', `$${params.length}`)); };
  const { sport, venue, faculty, date } = req.query;
  if (sport) add('m.sport_id = ?::int', sport);
  if (venue) add('m.venue_id = ?::int', venue);
  if (faculty) add('(m.home_id = ?::int or m.away_id = ?::int)', faculty);
  if (date) add("(m.start_at at time zone 'Asia/Bangkok')::date = ?::date", date);
  res.json(await q(
    `select m.*, s.name sport, v.name venue, h.name home, h.color home_color, a.name away, a.color away_color
     from matches m
     join sports s on s.id = m.sport_id
     left join venues v on v.id = m.venue_id
     join faculties h on h.id = m.home_id
     join faculties a on a.id = m.away_id
     ${where.length ? 'where ' + where.join(' and ') : ''}
     order by m.start_at, m.id`, params));
});
crud(r, 'matches', 'matches', ['sport_id', 'venue_id', 'home_id', 'away_id', 'start_at'], { list: false });

r.patch('/matches/:id/state', staff, async (req, res) => {
  const { status, quarter, predict_open } = req.body;
  const [row] = await q(
    `update matches set status = coalesce($2::text, status), quarter = coalesce($3::int, quarter),
       predict_open = coalesce($4::boolean, predict_open) where id = $1 returning *`,
    [req.params.id, status ?? null, quarter ?? null, predict_open ?? null]);
  row ? res.json(row) : res.status(404).json({ error: 'not found' });
});

// delta is applied atomically in SQL, so two referees can't overwrite each other
r.post('/matches/:id/score', staff, async (req, res) => {
  const { side, quarter, delta } = req.body;
  if (!['home', 'away'].includes(side) || ![1, 2, 3, 4].includes(quarter) || ![1, 2, 3, -1].includes(delta))
    return res.status(400).json({ error: 'bad side/quarter/delta' });
  const [row] = await q(
    `update matches set scores = jsonb_set(scores, array[$2::text, ($3::int - 1)::text],
       to_jsonb(greatest(0, (scores -> $2::text ->> ($3::int - 1))::int + $4::int)))
     where id = $1 and not settled returning *`,
    [req.params.id, side, quarter, delta]);
  row ? res.json(row) : res.status(404).json({ error: 'not found or already settled' });
});

r.post('/matches/:id/settle', staff, async (req, res) => {
  const out = await tx(async (c) => {
    const { rows: [m] } = await c.query('select * from matches where id = $1 for update', [req.params.id]);
    if (!m) return { code: 404, body: { error: 'not found' } };
    if (m.settled) return { code: 409, body: { error: 'already settled' } };
    const winner = winnerOf(m.scores);
    await c.query("update matches set status = 'finished', settled = true, predict_open = false where id = $1", [m.id]);
    await c.query(
      'update players set points = points + $3 where token in (select token from predictions where match_id = $1 and pick = $2)',
      [m.id, winner, PREDICT_POINTS]);
    return { code: 200, body: { winner } };
  });
  res.status(out.code).json(out.body);
});

export default r;
