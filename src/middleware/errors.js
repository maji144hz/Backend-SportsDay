const BAD_INPUT = ['23502', '23503', '23514', '22P02', '22007', '22008'];

export const errors = (err, req, res, next) => {
  if (err.code === '23505') return res.status(409).json({ error: 'duplicate' });
  if (err.type === 'entity.parse.failed' || BAD_INPUT.includes(err.code))
    return res.status(400).json({ error: 'bad input' });
  console.error(err);
  res.status(500).json({ error: 'server error' });
};
