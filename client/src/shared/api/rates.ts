import type { Rates } from '@/shared/currency/config';
import { apiRequest } from './http';

export const getRates = () => apiRequest<Rates>('/rates');
