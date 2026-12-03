import { companyDisplayNameParts as originalName, type CompanyDisplayIdentityLike, type CompanyDisplayNameParts } from './japanese-first-presentation.ts';
export type { CompanyDisplayIdentityLike, CompanyDisplayNameParts } from './japanese-first-presentation.ts';

const brands: Record<string, [string, string?]> = {
  '鴻海精密工業股份有限公司': ['Hon Hai / Foxconn', 'ホンハイ'],
  '華碩電腦股份有限公司': ['ASUS', 'エイスース'],
  '技嘉科技股份有限公司': ['GIGABYTE', 'ギガバイト'],
  '英業達股份有限公司': ['Inventec', 'インベンテック'],
  '仁寶電腦工業股份有限公司': ['Compal Electronics', 'コンパル'],
  '廣達電腦股份有限公司': ['Quanta Computer', 'クアンタ・コンピュータ'],
  '和碩聯合科技股份有限公司': ['Pegatron', 'ペガトロン'],
  '京元電子股份有限公司': ['King Yuan Electronics'],
  'テンセント': ['Tencent', 'テンセント'],
  'アリババ': ['Alibaba', 'アリババ'],
  'レノボ': ['Lenovo', 'レノボ'],
};

const nativeAliases: Readonly<Record<string, string[]>> = {
  'テンセント': ['腾讯', '騰訊'],
  'アリババ': ['阿里巴巴'],
  'レノボ': ['联想', '聯想'],
};

export function companyNameAliases(identity: CompanyDisplayIdentityLike) {
  const { primaryName, secondaryName } = companyDisplayNameParts(identity);
  return [...primaryName.split(' / '), secondaryName?.replace(/[（）]/g, ''), ...(nativeAliases[identity.japaneseName ?? ''] ?? [])].filter(Boolean);
}

export function companyDisplayNameParts(identity: CompanyDisplayIdentityLike): CompanyDisplayNameParts {
  const name = identity.name.trim();
  const japaneseName = identity.japaneseName?.trim();
  const nativeCompany = japaneseName && /股份有限公司$/.test(japaneseName);
  if (nativeCompany || ['テンセント', 'アリババ', 'レノボ'].includes(japaneseName ?? '')) {
    const [primaryName, reading] = brands[japaneseName!] ?? [name.replace(/,$/, '')];
    const secondaryName = reading ? `（${reading}）` : null;
    const visualName = primaryName + (secondaryName ?? '');
    return { primaryName, secondaryName, visualName, accessibleName: visualName };
  }
  return originalName(identity);
}
