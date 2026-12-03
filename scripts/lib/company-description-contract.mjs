import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const fixture=JSON.parse(readFileSync(new URL('../fixtures/company-descriptions-v01.json',import.meta.url),'utf8'));
const previous=JSON.parse(readFileSync(new URL('../fixtures/company-compare-expansion-financial-closure-v01.json',import.meta.url),'utf8'));
const sha=value=>createHash('sha256').update(value).digest('hex');
export function restoreDescriptionArtifact(path, bytes, contract=fixture) {
  assert.equal(sha(bytes),contract.sha256ByPath[path],path+': current description raw SHA before restoration');
  let html=bytes.toString();
  for(const t of contract.transitionsByPath[path] ?? []) {
    assert.equal(html.split(t.after).length-1,t.count,path+': '+t.id+' exact occurrence');
    html=html.replace(t.after,t.before);
  }
  assert.equal(sha(html),previous.sha256ByPath[path],path+': only exact declared description edits restore entire predecessor');
  return Buffer.from(html);
}
