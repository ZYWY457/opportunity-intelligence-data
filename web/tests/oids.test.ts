import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getPublishedResources, getResourceById, getResourceBySlug, getResourcesByCategory, getResourcesByRegion, getResourcesByEligibility, getUseCasesByResourceId, getResourcesByUseCase, getRelatedResources } from '../src/lib/oids/index.ts';
import { validateOids } from '../src/lib/oids/loader.ts';
import { collectionContent, resourceContent, resourceMetadata } from '../src/lib/content/index.ts';

const json = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const raw = () => ({ resources: json('../../data/resources.json'), categories: json('../../standards/categories.json'), relations: json('../../data/relations.json'), useCases: json('../../data/use_cases.json'), seo: json('../../content/seo_pages.json') });

test('loads public resources and rejects draft, internal and unknown IDs', () => {
  const source = raw().resources.records; const published = getPublishedResources();
  assert.equal(published.length, source.filter((x: any) => x.publication_status === 'PUBLISH_READY').length);
  assert.ok(published.every(x => x.publication_status === 'PUBLISH_READY'));
  for (const x of source.filter((x: any) => x.publication_status !== 'PUBLISH_READY')) assert.equal(getResourceById(x.resource_id), undefined);
  assert.equal(getResourceById('OIDS-999'), undefined);
  assert.equal(getResourceById('OIDS-001')?.resource_id, 'OIDS-001');
  assert.equal(getResourceBySlug('ai-01')?.resource_id, 'OIDS-001');
  assert.equal(getResourceBySlug('cl-02'), undefined);
});
test('filters category, region and eligibility against source fields', () => {
  const all = getPublishedResources();
  assert.deepEqual(getResourcesByCategory('AI_MODEL'), all.filter(x => x.primary_category === 'AI_MODEL'));
  assert.deepEqual(getResourcesByRegion('CN'), all.filter(x => x.regions.includes('CN')));
  assert.deepEqual(getResourcesByEligibility('STUDENT'), all.filter(x => [...x.eligibility.required, ...x.eligibility.optional].includes('STUDENT')));
});
test('preserves use-case confidence and filters private related resources', () => {
  const use = getUseCasesByResourceId('OIDS-001'); assert.ok(use.some(x => x.use_case_id === 'UC-002'));
  assert.ok(use.every(x => ['OFFICIAL', 'VERIFIED', 'INFERRED'].includes(x.relation_confidence)));
  assert.ok(getResourcesByUseCase('UC-002').some(x => x.resource_id === 'OIDS-001'));
  assert.ok(getRelatedResources('OIDS-001').every(x => x.resource.publication_status === 'PUBLISH_READY'));
  assert.deepEqual(getUseCasesByResourceId('OIDS-011'), []);
  assert.equal(collectionContent('UC-003'), undefined);
});
test('invalid IDs, references, conflicts and risk omissions fail explicitly', () => {
  for (const mutate of [
    (x: any) => { x.resources.records[1].resource_id = x.resources.records[0].resource_id; },
    (x: any) => { x.resources.records[0].primary_category = 'NOT_A_CATEGORY'; },
    (x: any) => { x.relations.resources[0].alternatives[0].target_resource_id = 'OIDS-999'; },
    (x: any) => { x.useCases.use_cases[0].description = 'conflict'; },
    (x: any) => { x.seo.publish_ready_pages[0].last_verified_date = '2000-01-01'; },
    (x: any) => { delete x.resources.records[0].risks.auto_renew; }
  ]) { const input = raw(); mutate(input); assert.throws(() => validateOids(input), /OIDS data error/); }
});
test('content and metadata preserve source values without invented canonical', () => {
  const r = getResourceById('OIDS-001')!; const content = resourceContent(r); const meta = resourceMetadata(r);
  assert.equal(content.quota, r.quota_summary); assert.equal(content.risks.overage_handling, r.risks.overage_handling);
  assert.equal(meta.jsonLd.name, r.name); assert.equal(meta.jsonLd.description, r.offer_summary); assert.equal(meta.canonical, undefined);
  assert.equal(resourceMetadata(r, new URL('https://example.org/')).canonical, 'https://example.org/resources/OIDS-001/');
});
