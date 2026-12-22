import { apiRequest } from '@/shared/api/http';
import type { Category } from '../model/types';

export const getCategories = () => apiRequest<Category[]>('/categories');

export const createCategory = (body: Omit<Category, 'id'>) =>
  apiRequest<Category>('/categories', { method: 'POST', body });
