import { Router } from 'express';
import { q } from '../db.js';
import { auth } from '../middleware/auth.js';

const r = Router();

r.get('/standings', async (req, res) => res.json(await q(
  `select f.id, f.name, f.color,
     count(*) filter (where m.medal = 'gold')::int gold,
     count(*) filter (where m.medal = 'silver')::int silver,
     count(*) filter (where m.medal = 'bronze')::int bronze
   from faculties f left join medals m on m.faculty_id = f.id
   group by f.id order by gold desc, silver desc, bronze desc, f.name`)));

r.get('/medals', async (req, res) => res.json(await q('select * from medals')));
r.put('/medals', auth('admin'), async (req, res) => {
  const { sport_id, medal, faculty_id } = req.body;
  res.json((await q(
    `insert into medals (sport_id, medal, faculty_id) values ($1, $2, $3)
     on conflict (sport_id, medal) do update set faculty_id = excluded.faculty_id returning *`,
    [sport_id, medal, faculty_id]))[0]);
});
r.delete('/medals/:sport/:medal', auth('admin'), async (req, res) => {
  await q('delete from medals where sport_id = $1 and medal = $2', [req.params.sport, req.params.medal]);
  res.status(204).end();
});

export default r;
