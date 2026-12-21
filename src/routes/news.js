import { Router } from 'express';
import { q } from '../db.js';
import { auth } from '../middleware/auth.js';

const r = Router();

r.get('/news', async (req, res) => res.json(await q('select * from news order by created_at desc, id desc limit 50')));
r.post('/news', auth('admin'), async (req, res) => {
  const { title, body } = req.body;
  res.status(201).json((await q('insert into news (title, body, author_id) values ($1, $2, $3) returning *',
    [title, body, req.user.id]))[0]);
});
r.put('/news/:id', auth('admin'), async (req, res) => {
  const [row] = await q('update news set title = $2, body = $3 where id = $1 returning *', [req.params.id, req.body.title, req.body.body]);
  row ? res.json(row) : res.status(404).json({ error: 'not found' });
});
r.delete('/news/:id', auth('admin'), async (req, res) => {
  await q('delete from news where id = $1', [req.params.id]);
  res.status(204).end();
});

export default r;
