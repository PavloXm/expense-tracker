import { Router, type Request } from 'express';
import type { AuthResponse } from '../../middleware/auth.js';

export const categoriesRouter = Router();

categoriesRouter.get('/', async (_req: Request, res: AuthResponse) => {
  const { data } = await res.locals.db
    .from('categories')
    .select('id, name, kind')
    .order('created_at')
    .order('name')
    .throwOnError();
  res.json(data);
});
