import { apiRequest } from '@/shared/api/http';
import type { Category } from '../model/types';

/** Усі категорії, разом із видаленими. */
export const getCategories = () => apiRequest<Category[]>('/categories');

export const createCategory = (body: Omit<Category, 'id' | 'is_archived'>) =>
  apiRequest<Category>('/categories', { method: 'POST', body });

/** Старі операції зберігають видалену категорію. */
export const deleteCategory = (id: string) =>
  apiRequest<void>(`/categories/${id}`, { method: 'DELETE' });
