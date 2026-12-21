import express from 'express';
import { notifyOnWrite, stream } from './lib/sse.js';
import { errors } from './middleware/errors.js';
import authRoutes from './routes/auth.js';
import masterdata from './routes/masterdata.js';
import matches from './routes/matches.js';
import medals from './routes/medals.js';
import athletes from './routes/athletes.js';
import predictions from './routes/predictions.js';
import news from './routes/news.js';
import reports from './routes/reports.js';

export const app = express();
app.use(express.json({ limit: '100kb' }));
app.get('/api/stream', stream);
app.use(notifyOnWrite);
for (const r of [authRoutes, masterdata, matches, medals, athletes, predictions, news, reports]) app.use('/api', r);
app.use(errors);
