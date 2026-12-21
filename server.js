import { readFileSync } from 'node:fs';
import { app } from './src/app.js';
import { pool, q } from './src/db.js';
import { hashPassword } from './src/lib/password.js';

await pool.query(readFileSync(new URL('./src/schema.sql', import.meta.url), 'utf8'));

// first admin comes from env; no admin exists until you set both
const { ADMIN_USER, ADMIN_PASSWORD } = process.env;
if (ADMIN_USER && ADMIN_PASSWORD && !(await q("select 1 from users where role = 'admin'")).length) {
  await q("insert into users (username, password_hash, role) values ($1, $2, 'admin')", [ADMIN_USER, hashPassword(ADMIN_PASSWORD)]);
  console.log(`created admin "${ADMIN_USER}"`);
}

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`http://localhost:${port}`));
