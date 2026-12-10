import { getUseCases, getResourcesByUseCase } from '../oids/index.ts';
import { data } from '../oids/loader.ts';
/** Use cases are suggestions, not a new source of resource facts. */
export function collectionContent(id: string) { const original = data.useCases.find(x => x.use_case_id === id); const useCase = getUseCases().find(x => x.use_case_id === id); if (!useCase || !original || original.related_resource_ids.length !== useCase.related_resource_ids.length) return undefined; return { title: useCase.use_case_name, description: useCase.description, confidence: useCase.relation_confidence, verificationStatus: useCase.verification_status, resources: getResourcesByUseCase(id) }; }
