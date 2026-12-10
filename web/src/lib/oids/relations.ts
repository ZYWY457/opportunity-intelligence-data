import { data } from './loader.ts';
import { getResourceById } from './resources.ts';
// A use-case description can name its related resources; excluding only IDs would leak them in prose.
export function getUseCases() { return data.useCases.filter(x => x.related_resource_ids.length > 0 && x.related_resource_ids.every(id => !!getResourceById(id))); }
export const getUseCasesByResourceId = (id: string) => getResourceById(id) ? getUseCases().filter(x => x.related_resource_ids.includes(id)) : [];
export const getResourcesByUseCase = (id: string) => (getUseCases().find(x => x.use_case_id === id)?.related_resource_ids ?? []).flatMap(id => { const resource = getResourceById(id); return resource ? [resource] : []; });
export function getRelatedResources(id: string) { if (!getResourceById(id)) return []; const relation = data.relations.find(x => x.resource_id === id); return [...(relation?.related_resources ?? []), ...(relation?.alternatives ?? [])].flatMap(link => { const resource = getResourceById(link.target_resource_id); return resource ? [{ resource, confidence: link.confidence }] : []; }); }
