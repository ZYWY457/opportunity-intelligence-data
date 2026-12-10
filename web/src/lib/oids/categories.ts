import { data } from './loader.ts';
export const getCategories = () => Object.entries(data.categories.primary_categories).map(([id, value]) => ({ id, ...value }));
export const getCategoryById = (id: string) => getCategories().find(x => x.id === id);
export { getResourcesByCategory } from './resources.ts';
