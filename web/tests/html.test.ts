import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getResourceById } from '../src/lib/oids/index.ts';

test('built static HTML contains real resource content and matching JSON-LD', () => {
  const r = getResourceById('OIDS-001')!; const html = readFileSync(new URL('../dist/resources/OIDS-001/index.html', import.meta.url), 'utf8');
  assert.ok(html.includes(r.name)); assert.ok(html.includes(r.quota_summary)); assert.ok(html.includes(r.last_verified_date));
  const match = html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/); assert.ok(match);
  const ld = JSON.parse(match[1]); assert.equal(ld.name, r.name); assert.equal(ld.description, r.offer_summary);
});
