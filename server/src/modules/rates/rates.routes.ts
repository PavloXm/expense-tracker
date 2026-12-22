import { Router } from 'express';
import { z } from 'zod';

const NBU_URL = 'https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?json';
const CACHE_MS = 60 * 60 * 1000;
const TIMEOUT_MS = 3000;

const nbuSchema = z.array(z.object({ cc: z.string(), rate: z.number().positive() }));

/** Скільки одиниць валюти коштує один євро. */
interface Rates {
  UAH: number;
  USD: number;
}

let cached: { rates: Rates; loadedAt: number } | null = null;

async function loadRates(): Promise<Rates> {
  const response = await fetch(NBU_URL, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`NBU rates: ${response.status}`);
  const rows = nbuSchema.parse(await response.json());
  // НБУ подає курси в гривнях.
  const eur = rows.find((row) => row.cc === 'EUR')?.rate;
  const usd = rows.find((row) => row.cc === 'USD')?.rate;
  if (!eur || !usd) throw new Error('NBU rates: EUR or USD is missing');
  return { UAH: eur, USD: eur / usd };
}

export const ratesRouter = Router();

ratesRouter.get('/', async (_req, res) => {
  if (!cached || Date.now() - cached.loadedAt > CACHE_MS) {
    try {
      cached = { rates: await loadRates(), loadedAt: Date.now() };
    } catch (error) {
      // Краще показати трохи застарілий курс, ніж жодного.
      if (!cached) throw error;
      console.error(error);
    }
  }
  res.json(cached.rates);
});
