import { apiRequest } from '@/shared/api/http';
import type { Category } from '../model/types';

export const getCategories = () => apiRequest<Category[]>('/categories');

export const createCategory = (body: Omit<Category, 'id'>) =>
  apiRequest<Category>('/categories', { method: 'POST', body });

/** Операції категорії переходять до `moveTo`. Без нього видаляється лише порожня категорія. */
export const deleteCategory = (id: string, moveTo?: string) =>
  apiRequest<void>(`/categories/${id}${moveTo ? `?move_to=${moveTo}` : ''}`, { method: 'DELETE' });
