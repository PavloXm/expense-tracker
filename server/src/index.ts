import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { requireAuth } from './middleware/auth.js';
import { errorHandler, notFound } from './middleware/error.js';
import { categoriesRouter } from './modules/categories/categories.routes.js';
import { monthsRouter } from './modules/months/months.routes.js';
import { statsRouter } from './modules/stats/stats.routes.js';
import { transactionsRouter } from './modules/transactions/transactions.routes.js';

const app = express();

app.disable('x-powered-by');
app.use(cors({ origin: env.CLIENT_URL }));
app.use(express.json({ limit: '100kb' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/categories', requireAuth, categoriesRouter);
app.use('/api/months', requireAuth, monthsRouter);
app.use('/api/stats', requireAuth, statsRouter);
app.use('/api/transactions', requireAuth, transactionsRouter);

app.use(notFound);
app.use(errorHandler);

// Vercel сам запускає експортований застосунок. Локально його запускає dev.ts.
export default app;
