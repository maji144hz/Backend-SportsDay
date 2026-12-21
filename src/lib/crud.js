import { q } from '../db.js';
import { auth } from '../middleware/auth.js';

// plain CRUD for master data; table/cols are constants, never user input
export const crud = (router, path, table, cols, { list = true } = {}) => {
  const ph = cols.map((_, i) => `$${i + 1}`);
  const vals = (b) => cols.map((c) => b[c]);
  const admin = auth('admin');
  if (list) router.get(`/${path}`, async (req, res) => res.json(await q(`select * from ${table} order by id`)));
  router.post(`/${path}`, admin, async (req, res) =>
    res.status(201).json((await q(`insert into ${table} (${cols}) values (${ph}) returning *`, vals(req.body)))[0]));
  router.put(`/${path}/:id`, admin, async (req, res) => {
    const set = cols.map((c, i) => `${c} = ${ph[i]}`);
    const [row] = await q(`update ${table} set ${set} where id = $${cols.length + 1} returning *`, [...vals(req.body), req.params.id]);
    row ? res.json(row) : res.status(404).json({ error: 'not found' });
  });
  router.delete(`/${path}/:id`, admin, async (req, res) => {
    await q(`delete from ${table} where id = $1`, [req.params.id]);
    res.status(204).end();
  });
};
