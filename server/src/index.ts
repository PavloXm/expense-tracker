import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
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

app.use('/api/categories', categoriesRouter);
app.use('/api/months', monthsRouter);
app.use('/api/stats', statsRouter);
app.use('/api/transactions', transactionsRouter);

app.use(notFound);
app.use(errorHandler);

// Vercel сам запускає експортований застосунок. Локально його запускає dev.ts.
export default app;
