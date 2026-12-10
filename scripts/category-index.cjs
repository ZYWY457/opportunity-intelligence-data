// OIDS classification index: derived only from the frozen dictionary and resource IDs.
// Usage: node scripts/category-index.cjs --write | --check
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = p => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const dictionary = read('standards/categories.json');
const source = read('data/resources.json');
const ids = new Set();
const categories = Object.entries(dictionary.primary_categories).map(([code, category]) => ({
  primary_category: code,
  label_zh: category.label_zh,
  secondary_categories: category.secondary_categories.map(secondary => ({ secondary_category: secondary, resource_ids: [] }))
}));
const lookup = new Map(categories.map(category => [category.primary_category, category]));
for (const resource of source.records) {
  if (ids.has(resource.resource_id)) throw new Error('Duplicate resource_id: ' + resource.resource_id);
  ids.add(resource.resource_id);
  const category = lookup.get(resource.primary_category);
  const secondary = category && category.secondary_categories.find(item => item.secondary_category === resource.secondary_category);
  if (!secondary) throw new Error('Invalid category pair for ' + resource.resource_id);
  secondary.resource_ids.push(resource.resource_id);
}
const output = JSON.stringify({
  schema_version: source.schema_version,
  derived_from: ['data/resources.json', 'standards/categories.json'],
  total_resources: ids.size,
  categories
}, null, 2) + '\n';
const target = path.join(root, 'data/category_index.json');
if (process.argv.length !== 3 || !['--write', '--check'].includes(process.argv[2])) {
  console.error('Usage: node scripts/category-index.cjs --write | --check');
  process.exitCode = 2;
} else if (process.argv[2] === '--write') {
  fs.writeFileSync(target, output, 'utf8');
  console.log('Updated data/category_index.json (' + ids.size + ' resources).');
} else {
  if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== output) {
    console.error('Category index is missing or out of date.');
    process.exitCode = 1;
  } else console.log('Category index is consistent (' + ids.size + ' resources).');
}
