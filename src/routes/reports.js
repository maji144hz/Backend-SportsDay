import { Router } from 'express';
import { q } from '../db.js';
import { auth } from '../middleware/auth.js';

const r = Router();

r.get('/reports/summary', auth('admin'), async (req, res) => {
  const matches = await q('select status, count(*)::int n from matches group by status');
  const [athletes] = await q('select count(*)::int total, count(checked_in_at)::int checked_in from athletes');
  const byFaculty = await q(
    `select f.name faculty, count(a.id)::int athletes, count(a.checked_in_at)::int checked_in
     from faculties f left join athletes a on a.faculty_id = f.id group by f.id order by f.name`);
  res.json({ matches, athletes, byFaculty });
});

export default r;
