import { data } from './loader.ts';
export const getPublishedResources = () => data.resources.filter(x => x.publication_status === 'PUBLISH_READY');
export const getResourceById = (id: string) => getPublishedResources().find(x => x.resource_id === id);
export const getResourceBySlug = (slug: string) => { const page = data.seoPages.find(x => x.slug === slug && x.publication_status === 'PUBLISH_READY'); return page ? getResourceById(page.resource_id) : undefined; };
export const getResourcesByCategory = (id: string) => getPublishedResources().filter(x => x.primary_category === id || x.secondary_category === id);
export const getResourcesByType = (type: string) => getPublishedResources().filter(x => x.resource_type === type);
export const getResourcesByRegion = (region: string) => getPublishedResources().filter(x => x.regions.includes(region));
export const getResourcesByEligibility = (eligibility: string) => getPublishedResources().filter(x => [...x.eligibility.required, ...x.eligibility.optional].includes(eligibility));
