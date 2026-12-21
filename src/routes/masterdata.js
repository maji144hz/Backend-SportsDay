import { Router } from 'express';
import { crud } from '../lib/crud.js';

const r = Router();
crud(r, 'faculties', 'faculties', ['name', 'color']);
crud(r, 'sports', 'sports', ['name', 'starters', 'subs']);
crud(r, 'venues', 'venues', ['name']);

export default r;
