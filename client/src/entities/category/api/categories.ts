import { apiRequest } from '@/shared/api/http';
import type { Category } from '../model/types';

export const getCategories = () => apiRequest<Category[]>('/categories');
