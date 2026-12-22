import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

export const discoveryChanges = JSON.parse(readFileSync(new URL('../fixtures/discovery-presentation-v01.json', import.meta.url)));
export const financeRefreshChanges = JSON.parse(readFileSync(new URL('../fixtures/financial-refresh-20261222-artifacts.json', import.meta.url)));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

// Byte offsets refer to the new artifact. Read right-to-left so offsets stay fixed.
function restoreByteTransition(path, bytes, transition) {
  if (!transition) return bytes;
  assert.equal(digest(bytes), transition.sha256, path + ': discovery raw SHA');
  for (const [offset, current, prior] of transition.changes.toReversed()) {
    const end = offset + Buffer.byteLength(current);
    assert.deepEqual(bytes.subarray(offset, end), Buffer.from(current), path + ': exact changed bytes');
    bytes = Buffer.concat([bytes.subarray(0, offset), Buffer.from(prior), bytes.subarray(end)]);
  }
  assert.equal(digest(bytes), transition.previousSha256, path + ': complete predecessor');
  return bytes;
}

export function restoreFinanceRefresh(path, bytes) {
  return restoreByteTransition(path, bytes, financeRefreshChanges[path]);
}

export function restoreDiscoveryPresentation(path, bytes) {
  return restoreByteTransition(path, restoreFinanceRefresh(path, bytes), discoveryChanges[path]);
}
