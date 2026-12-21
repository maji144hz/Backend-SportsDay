import pg from 'pg';

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
// an idle connection dropping (DB restart) must not crash the server
pool.on('error', (e) => console.error('pg pool error:', e.message));

export const q =(sql, params) => pool.query(sql, params).then((r) => r.rows);

// run fn(client) inside a transaction; rolls back if fn throws
export const tx = async (fn) => {
  const c = await pool.connect();
  try {
    await c.query('begin');
    const out = await fn(c);
    await c.query('commit');
    return out;
  } catch (e) {
    await c.query('rollback');
    throw e;
  } finally {
    c.release();
  }
};
