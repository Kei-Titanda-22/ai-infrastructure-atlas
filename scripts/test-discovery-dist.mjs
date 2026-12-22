import { createServer } from 'vite';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeSearchText } from '../src/lib/search-normalization.ts';

const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');
const data = name => JSON.parse(read('src/data/' + name + '.json'));
const decode = value => value.replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&');
const attr = (tag, name) => decode(tag.match(new RegExp(' ' + name + '="([^"]*)"'))?.[1] ?? '');
const home = read('dist/index.html');
const directory = read('dist/companies/index.html');
const atlas = read('dist/atlas/index.html');
const dates = data('company-content-dates');
const aliases = JSON.parse(attr(directory.match(/<div[^>]+id="companies-app"[^>]*>/)[0], 'data-tag-aliases'));
const canonical = tag => aliases[tag] ?? tag;
const newIds = new Set(data('atlas-expansion-v01').registeredCompanyIds);
const oldTags = new Set();
const companies = new Map();
const rows = new Map();
for (const match of directory.matchAll(/(<tr data-company-row[^>]*>)([\s\S]*?)<\/tr>/g)) {
  const id = match[2].match(/href="[^"]*\/companies\/([^/"]+)\/"/)[1];
  assert.ok(!rows.has(id), id);
  const company = data('companies/' + id);
  companies.set(id, company);
  if (!newIds.has(id)) for (const tag of company.tags) oldTags.add(tag);
  const tags = attr(match[1], 'data-tags').split('|');
  assert.deepEqual(tags, company.tags.map(canonical), id + ': filter uses canonical company tags');
  assert.equal(attr(match[1], 'data-sort-updated'), dates[id], id);
  const search = attr(match[1], 'data-search');
  for (const tag of company.tags) assert.ok(search.includes(normalizeSearchText(tag)), id + ': searchable ' + tag);
  rows.set(id, { tags, search, technologies: attr(match[1], 'data-technologies').split('|') });
}
assert.equal(rows.size, 200);
assert.equal(newIds.size, 100);
for (const id of newIds) {
  const tags = companies.get(id).tags;
  assert.ok(tags.length && tags.every(tag => oldTags.has(tag)), id + ': existing vocabulary');
}
assert.deepEqual(Object.keys(dates).sort(), [...rows.keys()].sort());
const terms = data('value-chain').flatMap(stage => stage.links);
const definitions = data('atlas-term-definitions');
assert.equal(terms.length, 61);
assert.deepEqual(Object.keys(definitions).sort(), terms.map(t => t.label).sort());
const techFilters = data('company-filter-contract').technologyFilters;
const termDetails = [...atlas.matchAll(/<details class="atlas-term"[^>]*>([\s\S]*?)<\/details>/g)].map(m => m[1]);
assert.equal(termDetails.length, terms.length);
for (const [i, term] of terms.entries()) {
  const disclosure = termDetails[i];
  assert.ok(disclosure.match(/<summary[^>]*>(.*?)<\/summary>/)?.[1] === term.label);
  assert.ok(disclosure.includes('>' + definitions[term.label] + '</p>'));
  const url = new URL(attr(disclosure.match(/<a [^>]+>/)[0], 'href'), 'https://atlas.invalid');
  assert.equal(url.pathname, '/ai-infrastructure-atlas/companies/');
  const key = term.technology ? 'technology' : term.tag ? 'tag' : 'q';
  const value = term.technology ?? term.tag ?? term.query;
  assert.deepEqual([...url.searchParams], [[key, value]]);
  const results = [];
  for (const [id, row] of rows) {
    let hit;
    if (key === 'technology') {
      hit = row.technologies.includes(value);
      const accepted = techFilters[value].tags;
      assert.equal(hit, companies.get(id).tags.some(tag => accepted.map(canonical).includes(canonical(tag))));
    } else if (key === 'tag') {
      hit = row.tags.includes(canonical(value));
      assert.equal(hit, companies.get(id).tags.some(tag => canonical(tag) === canonical(value)));
    } else {
      hit = normalizeSearchText(value).split(' ').every(token => row.search.includes(token));
    }
    if (hit) results.push(id);
  }
  assert.ok(results.length, term.label + ': empty destination');
  if (term.label === '液冷') assert.deepEqual(results.sort(), ['flex', 'hon-hai', 'nvent']);
}
const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' });
let history;
try {
  ({ financialHistory: history } = await server.ssrLoadModule('/src/lib/financial-history.ts'));
} finally {
  await server.close();
}
const financialCount = new Set(history.map(r => r.companyId)).size;
const decemberBatch = JSON.parse(read('src/data/financial-history-v05-batch25.json'));
assert.deepEqual([financialCount, history.length], [191, 1510 + decemberBatch.length]);
for (const [title, count] of [['収録企業', rows.size + '社'], ['決算収録企業', financialCount + '社'], ['決算収録期間', history.length.toLocaleString('ja-JP') + '件']]) {
  assert.ok(home.includes('<dt>' + title + '</dt><dd>' + count + '</dd>'), title);
}
for (const pr of [211,212,213,214]) assert.ok(home.includes('/pull/' + pr + '"'), 'release ' + pr);
const fox = rows.get('hon-hai');
for (const name of ['鴻海', 'ホンハイ', 'Foxconn', '2317']) assert.ok(fox.search.includes(normalizeSearchText(name)));
assert.ok(!rows.get('daikin').tags.includes(canonical('液冷')), 'air conditioning does not imply liquid cooling');
console.log(`Discovery HTML verified: 100 additional companies, 61 definitions and destinations, 200 directory rows, ${financialCount} financial companies / ${history.length} records.`);
