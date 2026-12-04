import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { research as contract, restoreResearchArtifact } from './lib/company-description-contract.mjs';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const data = path => JSON.parse(read('src/data/' + path));
const research = data('company-research-v01.json');
const descriptions = new Map(data('company-descriptions-v01.json').companies.map(row => [row.companyId, row]));
const sources = new Map(data('source-registry-manifest.json').shards.flatMap(data).map(source => [source.id, source]));
const seenStatements = new Set();
const required = ['business', 'operations', 'position', 'comparison', 'risk'];
const readOutput = process.argv.includes('--dist');
const verifyProfileLayout = (html, id) => {
  const nav = html.match(/<nav class="pilot-section-nav shell"[^>]*>([\s\S]*?)<\/nav>/);
  assert.ok(nav, id + ': horizontal section navigation');
  const sections = [...html.matchAll(/<section class="company-section" id="([^"]+)"/g)].map(([, target]) => target);
  assert.deepEqual(sections, [
    'research', ...(sections.includes('evidence') ? ['evidence'] : []),
    ...(sections.includes('facilities') ? ['facilities'] : []), 'financials', 'sources',
  ], id + ': common section order');
  const links = [...nav[1].matchAll(/href="#([^"]+)"/g)].map(([, target]) => target);
  assert.deepEqual(links, sections.filter(target => target !== 'evidence'), id + ': navigation targets match the page order');
  assert.doesNotMatch(html, /<(?:aside|nav) class="company-(?:sidebar|toc)"/, id + ': no separate sidebar layout');
  const overview = html.search(/class="pilot-hero-thesis"/);
  const researchStart = html.indexOf('id="research"');
  assert.ok(overview >= 0 && overview < nav.index && nav.index < researchStart, id + ': overview, navigation, then research');
  const researchHtml = html.slice(researchStart, html.indexOf('id="financials"'));
  const headings = [...researchHtml.matchAll(/<h3>(AIインフラでの位置|競争優位|主要製品・技術|リスク・確認点)<\/h3>/g)].map(([, title]) => title);
  assert.deepEqual(headings.slice(0, 4), ['AIインフラでの位置', '競争優位', '主要製品・技術', 'リスク・確認点'], id + ': common research sections');
  assert.match(researchHtml, /<details class="pilot-research-supplement">/, id + ': supplemental research is expandable');
  assert.match(html, /<h2>財務・主要KPI<\/h2>/, id + ': consistent financial section');
  assert.match(html, /<ol class="source-bibliography">/, id + ': numbered bibliography');
};
if (readOutput) {
  // Company IDs follow the collection's JSON paths, including future additions.
  const companyIds = readdirSync(new URL('src/data/companies/', root), { recursive: true })
    .filter(path => path.endsWith('.json'))
    .map(path => path.replaceAll('\\', '/').slice(0, -5));
  assert.ok(companyIds.length > 0);
  for (const id of companyIds) verifyProfileLayout(read('dist/companies/' + id + '/index.html'), id);
  console.log('Permanent company profile layout verified:', companyIds.length, 'companies');
}
let claimCount = 0;
const shards = data('company-evidence-manifest.json').shards.map(data);
const bindings = new Map(shards.flatMap(s => s.evidence).map(e => [e.id, e]));
const legacyProducts = new Map();
for (const c of shards.flatMap(s => s.claims)) {
  if (c.category !== 'products' || c.verificationStatus === 'needs-review') continue;
  for (const id of c.evidenceIds) {
    const e = bindings.get(id);
    if (e?.support !== 'supports' || e.claimId !== c.id) continue;
    assert.equal(sources.get(e.sourceId)?.companyId, c.companyId);
    const location = Object.values(e.locator).filter(Boolean).join(' · ');
    assert.ok(location.trim());
    if (!legacyProducts.has(c.companyId)) legacyProducts.set(c.companyId, []);
    legacyProducts.get(c.companyId).push({sourceId: e.sourceId, location});
  }
}
assert.equal(new Set([...legacyProducts.keys(), ...descriptions.keys()]).size, 200);
assert.ok(research.companies.some(r => legacyProducts.has(r.peerId)), 'rendered comparison crosses cohorts');
const relationshipKinds = new Set(['会社が挙げる直接競合', '製品市場が重なる比較対象', '工程で補完する製品・サービス', '同じ用途・設備需要から比較']);

assert.deepEqual(research.companies.map(row => row.companyId).sort(), [...descriptions.keys()].sort());
for (const row of research.companies) {
  const id = row.companyId;
  const own = descriptions.get(id);
  const peer = descriptions.get(row.peerId);
  assert.ok(relationshipKinds.has(row.comparisonKind));
  assert.ok((peer || legacyProducts.has(row.peerId)) && row.peerId !== id, id + ': identified comparison company');
  assert.ok(row.openQuestion.trim(), id + ': outstanding question');
  const categories = row.claims.map(c => c.category);
  assert.equal(categories.filter(c => c !== 'risk').length, required.length - 1, id);
  const documentaryRisks = row.claims.filter(c => c.category === 'risk' && c.claimType !== 'atlas-analysis');
  assert.ok(documentaryRisks.length, id + ': identify a documented exposure or operating condition');
  if (row.comparisonKind === '会社が挙げる直接競合') {
    const comparison = row.claims.find(c => c.category === 'comparison');
    assert.ok(comparison.locations.some(i => /Competition|競合/.test(row.references[i]?.location)), id + ': documented competition');
  }
  for (const claim of documentaryRisks) {
    assert.ok(claim.locations.length > 0, id + ': issuer risk needs a specific documentary location');
  }
  for (const category of required) assert.ok(categories.includes(category), id + ': ' + category);
  const outputs = readOutput ? [
    read('dist/companies/' + id + '/index.html'),
    read('dist/evidence-fragments/company-compare-evidence-v01/' + id + '/index.html'),
  ] : [];
  if (readOutput) {
    for (const target of ['overview', 'position', 'products', 'advantages', 'competitors', 'risks']) {
      assert.equal(outputs[0].split('id="' + target + '"').length, 2, id + ': retains incoming link #' + target);
    }
    if (!outputs[0].includes('data-current-financial-result')) {
      assert.ok(outputs[0].includes('決算履歴は未収録です。'), id + ': missing financials are explicit');
    }
  }
  for (const ref of row.references) {
    assert.equal(sources.get(ref.sourceId)?.companyId, id);
    assert.ok(ref.location.trim());
  }
  for (const claim of row.claims) {
    claimCount++;
    assert.ok(required.includes(claim.category));
    const types = ['business', 'operations'].includes(claim.category) ? ['fact', 'issuer-account'] : claim.category === 'risk' ? ['fact', 'issuer-account', 'atlas-analysis'] : ['atlas-analysis'];
    assert.ok(types.includes(claim.claimType), id + ': appropriate attribution');
    assert.ok(claim.statement.trim() && !seenStatements.has(claim.statement), id + ': distinct claim');
    seenStatements.add(claim.statement);
    const exact = claim.category === 'risk' && claim.locations.length > 0;
    const premises = claim.claimType === 'atlas-analysis' && !exact ? row.claims.find(c => c.category === 'business').locations : [];
    const refs = [...new Set([...premises, ...claim.locations])].map(i => {
      assert.ok(Number.isInteger(i) && row.references[i], id + ': valid source locator');
      return row.references[i];
    });
    if (claim.category === 'comparison' && !peer) refs.push(...legacyProducts.get(row.peerId));
    const usedDescriptions = exact ? [] : [own];
    if (peer && claim.category === 'comparison') usedDescriptions.push(peer);
    for (const description of usedDescriptions) {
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
      const paragraph = '<p>' + claim.statement + '</p>';
      const parts = section.split(paragraph);
      assert.equal(parts.length, 2, id + ': unique visible claim');
      const evidence = parts[1].split('</details>')[0];
      assert.ok(evidence.includes('<details'), id + ': claim has its own sources');
      const label = { 'issuer-account': '会社側の説明', 'atlas-analysis': 'Atlas分析', fact: claim.category === 'risk' ? '一次資料で確認した事実' : '一次資料に基づく事業解説' }[claim.claimType];
      assert.ok(parts[0].trimEnd().endsWith(label + '</small>'), id + ': visible attribution');
      assert.ok(section.includes('人間レビュー未実施'));
      for (const ref of refs) {
        const url = new URL(sources.get(ref.sourceId).url);
        if (ref.pdfPage === null) url.hash = '';
        if (ref.pdfPage) url.hash = 'page=' + ref.pdfPage;
        const expectedHref = ref.pdfPage !== undefined ? url.href : sources.get(ref.sourceId).url;
        assert.ok([...evidence.matchAll(/<a class="source-link" href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].some(([, href, body]) => href === expectedHref && body.endsWith(' · ' + ref.location)), id + ': rendered source and locator ' + ref.sourceId);
      }
      if (claim.category === 'comparison') assert.ok(section.includes('/companies/' + row.peerId + '/') && section.includes(row.comparisonKind));
      if (claim.category === 'risk') assert.ok(section.includes(row.openQuestion));
    }
  }
}
if (readOutput) {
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
