import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { restoreResearchArtifact } from './lib/company-description-contract.mjs';
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const data = path => JSON.parse(read('src/data/' + path));
const research = data('company-research-v01.json');
const descriptions = new Map(data('company-descriptions-v01.json').companies.map(row => [row.companyId, row]));
const sources = new Map(data('source-registry-manifest.json').shards.flatMap(data).map(source => [source.id, source]));
const seenStatements = new Set();
const required = ['business', 'operations', 'position', 'comparison', 'risk'];
const readOutput = process.argv.includes('--dist');
let claimCount = 0;

assert.deepEqual(research.companies.map(row => row.companyId).sort(), [...descriptions.keys()].sort());
for (const row of research.companies) {
  const id = row.companyId;
  const own = descriptions.get(id);
  const peer = descriptions.get(row.peerId);
  assert.ok(peer && row.peerId !== id, id + ': identified comparison company');
  assert.ok(row.openQuestion.trim(), id + ': outstanding question');
  const categories = row.claims.map(c => c.category);
  assert.equal(new Set(categories).size, categories.length, id);
  for (const category of required) assert.ok(categories.includes(category), id + ': ' + category);
  const outputs = readOutput ? [
    read('dist/companies/' + id + '/index.html'),
    read('dist/evidence-fragments/company-compare-evidence-v01/' + id + '/index.html'),
  ] : [];
  for (const ref of row.references) {
    assert.equal(sources.get(ref.sourceId)?.companyId, id);
    assert.ok(ref.location.trim());
  }
  for (const claim of row.claims) {
    claimCount++;
    assert.ok(required.includes(claim.category));
    const types = ['business', 'operations'].includes(claim.category) ? ['fact', 'issuer-account'] : ['atlas-analysis'];
    assert.ok(types.includes(claim.claimType), id + ': appropriate attribution');
    assert.ok(claim.statement.trim() && !seenStatements.has(claim.statement), id + ': distinct claim');
    seenStatements.add(claim.statement);
    const premises = claim.claimType === 'atlas-analysis' ? row.claims.find(c => c.category === 'business').locations : [];
    const refs = [...new Set([...premises, ...claim.locations])].map(i => {
      assert.ok(Number.isInteger(i) && row.references[i], id + ': valid source locator');
      return row.references[i];
    });
    for (const description of claim.category === 'comparison' ? [own, peer] : [own]) {
      for (const refId of new Set(description.products.flatMap(product => product.referenceIds))) {
        const ref = description.references.find(entry => entry.id === refId);
        refs.push({ sourceId: ref.sourceId, location: ref.heading + ' · ' + ref.page });
      }
    }
    assert.ok(refs.length, id + ': documentary basis');
    for (const html of outputs) {
      const marker = '<section data-company-research="' + claim.category + '">';
      assert.equal(html.split(marker).length, 2, id + ': exactly one ' + claim.category);
      const section = html.split(marker)[1].split('</section>')[0].replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
      assert.ok(section.includes(claim.statement), id + ': visible claim text');
      assert.ok(section.includes('人間レビュー未実施'));
      for (const ref of refs) {
        assert.ok(section.includes(sources.get(ref.sourceId).url) && section.includes(ref.location), id + ': rendered source and locator ' + ref.sourceId);
      }
      if (claim.category === 'comparison') assert.ok(section.includes('/companies/' + row.peerId + '/'));
      if (claim.category === 'risk') assert.ok(section.includes(row.openQuestion));
    }
  }
}
if (readOutput) {
  const contract = JSON.parse(read('scripts/fixtures/company-research-v01.json'));
  const path = 'aaon/index.html';
  const original = read('dist/evidence-fragments/company-compare-evidence-v01/' + path);
  const block = original.match(/<section data-company-research="business">[\s\S]*?<\/section>/)[0];
  const invalid = [
    original.replace(block, ''),
    original.replace(block, block + block),
    original.replace(block, block.replace('href="https://', 'href="https://example.invalid/')),
    original.replace('data-schema-version="0.1"', 'data-schema-version="bad"'),
    original + ' ',
  ];
  for (const mutated of invalid) {
    assert.notEqual(mutated, original);
    const bytes = Buffer.from(mutated);
    const changed = structuredClone(contract);
    changed.sha256ByPath[path] = createHash('sha256').update(bytes).digest('hex');
    assert.throws(() => restoreResearchArtifact(path, bytes, changed), 'even a changed current SHA cannot hide unauthorized content');
  }
}
console.log('Company research verified:', research.companies.length, 'companies /', claimCount, 'claims /', readOutput ? 'detail and Compare HTML' : 'source data');
