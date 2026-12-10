// Compatibility facade for existing pages; JSON loading and validation live in oids/.
import { data } from './oids/loader.ts';
import { getPublishedResources, getRelatedResources, getUseCasesByResourceId } from './oids/index.ts';
export type { Resource } from './oids/types.ts';
export const resources = getPublishedResources();
export const categoryEntries = Object.entries(data.categories.primary_categories);
export const categoryLabel = (id: string) => (data.categories.primary_categories as Record<string, {label_zh: string}>)[id]?.label_zh ?? id;
export const typeLabel = (id: string) => (data.categories.resource_types as Record<string, string>)[id] ?? id;
export const regionLabel = (id: string) => (data.categories.region_tags as Record<string, string>)[id] ?? id;
export const audienceLabel = (id: string) => (data.categories.eligibility_tags as Record<string, string>)[id] ?? id;
export const riskLabel = (id: string) => (data.categories.risk_tags as Record<string, string>)[id] ?? id;
export const resourceUrl = (id: string) => `/resources/${id}/`;
export const categoryUrl = (id: string) => `/categories/${id}/`;
export const relatedFor = (id: string) => getRelatedResources(id).map(x => x.resource);
export function usesFor(id: string) { return { direct: resources.some(x => x.resource_id === id) ? data.relations.find(x => x.resource_id === id)?.use_cases ?? [] : [], scenarios: getUseCasesByResourceId(id) }; }
