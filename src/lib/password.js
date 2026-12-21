import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export const hashPassword = (pw) => {
  const salt = randomBytes(16);
  return `${salt.toString('hex')}:${scryptSync(pw, salt, 64).toString('hex')}`;
};

export const verifyPassword = (pw, stored) => {
  const [salt, key] = stored.split(':');
  return timingSafeEqual(scryptSync(pw, Buffer.from(salt, 'hex'), 64), Buffer.from(key, 'hex'));
};
