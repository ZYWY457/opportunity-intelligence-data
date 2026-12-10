import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { OidsDataError } from './errors.ts';
import type { Resource, Relation, UseCase, SeoPage } from './types.ts';
import type categoryData from '../../../../standards/categories.json';

type Dictionary = typeof categoryData;
export interface OidsData { resources: Resource[]; categories: Dictionary; relations: Relation[]; useCases: UseCase[]; seoPages: SeoPage[] }
type Raw = { resources: { records: Resource[] }; categories: Dictionary; relations: { resources: Relation[]; use_cases: UseCase[] }; useCases: { use_cases: UseCase[] }; seo: { publish_ready_pages: SeoPage[]; draft_only_pages: SeoPage[] } };
const fail = (message: string): never => { throw new OidsDataError(message); };
function unique<T>(items: T[], key: (item: T) => string, label: string) { const seen = new Set<string>(); for (const item of items) { const id = key(item); if (!id || seen.has(id)) fail(`${label}: missing or duplicate ID ${id}`); seen.add(id); } }

/** Structural and referential checks only; these do not verify external facts. */
export function validateOids(raw: Raw): OidsData {
  if (!raw || !Array.isArray(raw.resources?.records) || !Array.isArray(raw.relations?.resources) || !Array.isArray(raw.relations?.use_cases) || !Array.isArray(raw.useCases?.use_cases) || !Array.isArray(raw.seo?.publish_ready_pages) || !Array.isArray(raw.seo?.draft_only_pages) || !raw.categories?.primary_categories || !raw.categories?.resource_types || !raw.categories?.publication_statuses) fail('missing required dataset structure');
  const resources = raw.resources.records, relations = raw.relations.resources, useCases = raw.useCases.use_cases, seoPages = [...raw.seo.publish_ready_pages, ...raw.seo.draft_only_pages];
  unique(resources, x => x.resource_id, 'resources'); unique(relations, x => x.resource_id, 'relations'); unique(useCases, x => x.use_case_id, 'use cases'); unique(seoPages, x => x.resource_id, 'SEO resources'); unique(seoPages, x => x.slug, 'SEO slugs');
  if (!isDeepStrictEqual(raw.relations.use_cases, useCases)) fail('data/use_cases.json conflicts with data/relations.json use_cases');
  const byId = new Map(resources.map(x => [x.resource_id, x])); const uses = new Set(useCases.map(x => x.use_case_id));
  const ref = (id: string, where: string) => { if (!byId.has(id)) fail(`${where}: unknown resource ${id}`); };
  const useRef = (id: string, where: string) => { if (!uses.has(id)) fail(`${where}: unknown use case ${id}`); };
  for (const x of resources) {
    const id = x.resource_id; const cat = raw.categories.primary_categories[x.primary_category as keyof Dictionary['primary_categories']];
    if (!Array.isArray(x.supersedes) || !Array.isArray(x.regions) || !x.eligibility || !Array.isArray(x.eligibility.required) || !Array.isArray(x.eligibility.optional)) fail(`${id}: missing required resource structure`);
    if (!cat) fail(`${id}.primary_category: invalid ${x.primary_category}`);
    if (!cat.secondary_categories.includes(x.secondary_category as never)) fail(`${id}.secondary_category: invalid ${x.secondary_category}`);
    if (!(x.resource_type in raw.categories.resource_types)) fail(`${id}.resource_type: invalid ${x.resource_type}`);
    if (!(x.publication_status in raw.categories.publication_statuses)) fail(`${id}.publication_status: invalid ${x.publication_status}`);
    if (x.duplicate_of) ref(x.duplicate_of, `${id}.duplicate_of`);
    if (x.superseded_by) { ref(x.superseded_by, `${id}.superseded_by`); if (!byId.get(x.superseded_by)!.supersedes.includes(id)) fail(`${id}.superseded_by: reverse relation missing`); }
    for (const target of x.supersedes) { ref(target, `${id}.supersedes`); if (byId.get(target)!.superseded_by !== id) fail(`${id}.supersedes: reverse relation missing for ${target}`); }
    if (x.publication_status === 'PUBLISH_READY') {
      if (!x.official_website || !x.application_url || !Array.isArray(x.source_links) || !x.source_links.length || x.source_links.some(s => !s.url || !s.label) || !x.last_verified_date) fail(`${id}: missing official source or verification date`);
      if (!x.risks || !Array.isArray(x.risks.risk_tags) || !('payment_binding_required' in x.risks) || !('overage_handling' in x.risks) || !('auto_charge' in x.risks) || !('auto_renew' in x.risks) || !('manual_cancel_required' in x.risks) || !('commercial_use_allowed' in x.risks)) fail(`${id}.risks: missing required risk fields`);
    }
  }
  for (const x of relations) { ref(x.resource_id, 'relations'); if (!Array.isArray(x.related_resources) || !Array.isArray(x.alternatives) || !Array.isArray(x.use_case_ids)) fail(`${x.resource_id}: missing relation structure`); for (const group of [x.related_resources, x.alternatives]) for (const link of group) ref(link.target_resource_id, `${x.resource_id}.relations`); for (const id of x.use_case_ids) { useRef(id, `${x.resource_id}.use_case_ids`); if (!useCases.find(u => u.use_case_id === id)!.related_resource_ids.includes(x.resource_id)) fail(`${x.resource_id}.use_case_ids: ${id} reverse relation missing`); } if (x.superseded_by !== byId.get(x.resource_id)!.superseded_by || !isDeepStrictEqual(x.supersedes, byId.get(x.resource_id)!.supersedes)) fail(`${x.resource_id}: resource and relation historical links conflict`); }
  for (const x of useCases) { if (!Array.isArray(x.related_resource_ids)) fail(`${x.use_case_id}: missing related_resource_ids`); for (const id of x.related_resource_ids) ref(id, `${x.use_case_id}.related_resource_ids`); }
  for (const x of seoPages) { ref(x.resource_id, 'SEO'); const resource = byId.get(x.resource_id)!; if (resource.publication_status !== x.publication_status) fail(`${x.resource_id}.publication_status: SEO conflicts with resource`); if (!isDeepStrictEqual(x.source_links, resource.source_links) || x.last_verified_date !== resource.last_verified_date) fail(`${x.resource_id}: SEO sources or verification date conflict with resource`); if (!Array.isArray(x.use_case_ids)) fail(`${x.resource_id}.seo.use_case_ids: missing`); for (const id of x.use_case_ids) useRef(id, `${x.resource_id}.seo.use_case_ids`); }
  return { resources, categories: raw.categories, relations, useCases, seoPages };
}
function read(path: string): unknown { try { return JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8')); } catch (e) { return fail(`${path}: cannot read or parse JSON: ${e instanceof Error ? e.message : String(e)}`); } }
export function loadOids(): OidsData { return validateOids({ resources: read('../../../../data/resources.json'), categories: read('../../../../standards/categories.json'), relations: read('../../../../data/relations.json'), useCases: read('../../../../data/use_cases.json'), seo: read('../../../../content/seo_pages.json') } as Raw); }
export const data = loadOids();
