import { z } from 'zod';

/** Відповідає numeric(12, 2) у базі. */
export const amountSchema = z.number().positive().max(9_999_999_999.99).multipleOf(0.01);
