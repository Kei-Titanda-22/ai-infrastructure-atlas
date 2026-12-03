import { discoveryChanges, restoreDiscoveryPresentation } from './discovery-presentation-contract.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const fixture=JSON.parse(readFileSync(new URL('../fixtures/company-descriptions-v01.json',import.meta.url),'utf8'));
const previous=JSON.parse(readFileSync(new URL('../fixtures/company-compare-expansion-financial-closure-v01.json',import.meta.url),'utf8'));
const sha=value=>createHash('sha256').update(value).digest('hex');
const priorResearch = JSON.parse(readFileSync(new URL('../fixtures/company-research-v01.json', import.meta.url), 'utf8'));
const changes = JSON.parse(readFileSync(new URL('../fixtures/company-research-risk-review-v01.json', import.meta.url), 'utf8'));
export const research = structuredClone(priorResearch);
for (const [path, change] of Object.entries(changes)) {
  assert.ok(priorResearch.sectionDigests[path], 'only expansion company sections may change');
  research.sha256ByPath[path] = change.sha256;
  for (const [category, digest] of Object.entries(change.sections)) {
    assert.ok(['risk', 'comparison'].includes(category), 'scope of risk and peer review');
    research.sectionDigests[path][category] = digest;
  }
}

export const activeAssetShas = { ...research.sha256ByPath };
for (const [path, change] of Object.entries(discoveryChanges)) {
  if (path === 'compare') continue;
  assert.equal(change.previousSha256, research.sha256ByPath[path], path + ': published research baseline');
  activeAssetShas[path] = change.sha256;
}

export function restoreResearchArtifact(path, bytes, contract = research) {
  bytes = restoreDiscoveryPresentation(path, bytes);
  assert.equal(sha(bytes), contract.sha256ByPath[path], path + ': current research raw SHA');
  const expected = contract.sectionDigests[path] ?? {};
  const seen = new Set();
  let html = bytes.toString().replace(/<section data-company-research="([^"]+)">[\s\S]*?<\/section>/g, (section, category) => {
    assert.equal(sha(section), expected[category], path + ': exact research section');
    assert.ok(!seen.has(category), path + ': duplicate research section');
    seen.add(category);
    return '';
  });
  assert.deepEqual([...seen].sort(), Object.keys(expected).sort(), path + ': research section set');
  for (const [slot, label] of Object.entries(contract.priorMissingLabels[path] ?? {})) {
    assert.ok(['technology-moat', 'key-risks'].includes(slot));
    const marker = '<template data-company-slot="' + slot + '"';
    assert.equal(html.split(marker).length, 2, path + ': unique slot');
    const start = html.indexOf(marker);
    const end = html.indexOf('</template>', start);
    const template = html.slice(start, end);
    assert.ok(template.slice(0, template.indexOf('>')).includes('data-has-content="true"'));
    html = html.slice(0, start) + template.replace('data-has-content="true"', 'data-has-content="false"') +
      '<p class="evidence-missing">' + label + '</p>' + html.slice(end);
  }
  assert.equal(sha(html), fixture.sha256ByPath[path], path + ': exact predecessor after research restoration');
  return Buffer.from(html);
}

export function restoreDescriptionArtifact(path, bytes, contract=fixture) {
  bytes = restoreResearchArtifact(path, bytes);
  assert.equal(sha(bytes),contract.sha256ByPath[path],path+': current description raw SHA before restoration');
  let html=bytes.toString();
  for(const t of contract.transitionsByPath[path] ?? []) {
    assert.equal(html.split(t.after).length-1,t.count,path+': '+t.id+' exact occurrence');
    html=html.replace(t.after,t.before);
  }
  assert.equal(sha(html),previous.sha256ByPath[path],path+': only exact declared description edits restore entire predecessor');
  return Buffer.from(html);
}
