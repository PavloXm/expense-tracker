import { apiRequest } from '@/shared/api/http';
import type { Category } from '../model/types';

export const getCategories = (token: string) => apiRequest<Category[]>('/categories', { token });
