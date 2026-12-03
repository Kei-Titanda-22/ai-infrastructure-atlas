import valueChain from '../data/value-chain.json';

// Preserve stored tags and accept historical URLs while filtering equivalent terms together.
const tagGroups = [
  ['network silicon', 'ネットワーク半導体'], ['flash memory', 'フラッシュメモリ'], ['automotive', '車載'],
  ['シリコンウェハ', 'silicon wafer', 'シリコンウエハ'], ['センサ', 'sensor', 'センサー'],
  ['パッケージ基板', 'package substrate'], ['フォトレジスト', 'photoresist'],
  ['マシンビジョン', 'machine vision'], ['ダイボンディング', 'die bonding'],
  ['半導体テスト', 'semiconductor test'], ['半導体ガス', 'semiconductor gas'],
  ['liquid cooling', '液冷', '液体冷却'], ['metrology', '計測'], ['inspection', '検査'], ['lithography', '半導体露光', 'リソグラフィ', '露光'],
  ['foundry', 'ファウンドリ'], ['advanced packaging', '先端パッケージ'],
  ['industrial robot', '産業用ロボット'], ['factory automation', 'FA', '産業自動化'],
  ['photonics', 'フォトニクス'], ['silicon photonics', 'シリコンフォトニクス'],
  ...valueChain.flatMap(stage => stage.links.filter(link => link.tag).map(link => [link.tag!, link.label])),
];
export const canonical = new Map<string,string>();
for (const [first, ...aliases] of tagGroups) {
  const key = canonical.get(first) ?? first;
  for (const term of [first, ...aliases]) canonical.set(term, key);
}
export const tagKey = (tag: string) => canonical.get(tag) ?? tag;
export const equivalentTags = (tags: string[]) => [...canonical].filter(([,key]) => tags.some(tag => tagKey(tag) === key)).map(([term]) => term);
