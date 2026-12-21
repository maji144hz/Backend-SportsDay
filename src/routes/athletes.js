import { Router } from 'express';
import { q } from '../db.js';
import { auth } from '../middleware/auth.js';

const r = Router();

// quota check and insert are one statement, so concurrent signups can't overfill a team
r.post('/athletes', async (req, res) => {
  const { student_id, name, faculty_id, sport_id, role } = req.body;
  const rows = await q(
    `insert into athletes (student_id, name, faculty_id, sport_id, role)
     select $1::text, $2::text, $3::int, $4::int, $5::text
     where (select count(*) from athletes where faculty_id = $3::int and sport_id = $4::int and role = $5::text)
         < (select case when $5::text = 'starter' then starters else subs end from sports where id = $4::int)
     returning code, name, role`,
    [student_id, name, faculty_id, sport_id, role]);
  rows.length ? res.status(201).json(rows[0]) : res.status(409).json({ error: 'quota full' });
});

r.get('/athletes/quota', async (req, res) => res.json(await q(
  'select faculty_id, sport_id, role, count(*)::int n from athletes group by 1, 2, 3')));

r.get('/athletes', auth('admin', 'referee'), async (req, res) => {
  const { q: term = '', sport, faculty } = req.query;
  res.json(await q(
    `select a.id, a.code, a.student_id, a.name, a.role, a.checked_in_at, f.name faculty, s.name sport
     from athletes a join faculties f on f.id = a.faculty_id join sports s on s.id = a.sport_id
     where (a.name ilike $1 or a.student_id ilike $1)
       and ($2::int is null or a.sport_id = $2::int) and ($3::int is null or a.faculty_id = $3::int)
     order by s.name, f.name, a.role desc, a.name limit 500`,
    [`%${term}%`, sport || null, faculty || null]));
});

r.post('/checkin', auth('admin', 'referee'), async (req, res) => {
  const { code, id } = req.body;
  const [row] = await q(
    `update athletes set checked_in_at = coalesce(checked_in_at, now())
     where ($1::uuid is not null and code = $1::uuid) or ($2::int is not null and id = $2::int) returning id, name, role`,
    [code || null, id || null]);
  row ? res.json(row) : res.status(404).json({ error: 'athlete not found' });
});

export default r;
