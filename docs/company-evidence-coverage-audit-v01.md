# 100-company Company Evidence Coverage Audit v0.1

- Data as of: `2026-12-02`
- Input digest: `sha256:42e3d333e9b6161ef59e3d55c39c9dfd7bcb6fc86bedc257d56940905cccf797`
- Scope: 100 companies × 11 categories = 1,100 pairs
- Company Evidence enrichment: **Arm / ASML only**
- This is a coverage audit, not a Company Evaluation Score.

## Executive summary

Freeze Schema v0.2の11 Categoryを100社へ投影し、1,100 pairを機械監査した。Pilot 5社の既存Coverage Recordを維持し、Batch 01のArm / ASMLはmanifest経由のCoverage Recordを正とする。残る93社ではlegacy本文や汎用IR Sourceだけをcompleteへ昇格していない。

結果はcomplete **321**、partial **740**、not-started **39**。低CoverageはCI failureにせず、次の一次資料補強順を作るbaselineとして固定する。

## 100-company totals

| Companies | Categories | Pairs | Complete | Partial | Not-started |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 100 | 11 | 1,100 | 321 | 740 | 39 |

## Category coverage

| Category | Complete | Partial | Not-started | Direct Source | Claim + Evidence | Migration candidate |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `company-overview` | 99 | 1 | 0 | 100 | 100 | 0 |
| `ai-infrastructure-role` | 5 | 95 | 0 | 100 | 100 | 0 |
| `products` | 100 | 0 | 0 | 100 | 100 | 0 |
| `technology` | 1 | 99 | 0 | 100 | 100 | 0 |
| `value-chain-position` | 100 | 0 | 0 | 100 | 100 | 0 |
| `manufacturing-facilities` | 13 | 72 | 15 | 85 | 85 | 0 |
| `capacity-expansion` | 3 | 73 | 24 | 76 | 76 | 0 |
| `customer-end-market` | 0 | 100 | 0 | 99 | 99 | 0 |
| `competitive-positioning` | 0 | 100 | 0 | 100 | 100 | 0 |
| `strategy` | 0 | 100 | 0 | 100 | 100 | 0 |
| `risks` | 0 | 100 | 0 | 100 | 100 | 0 |

## Missing status

| Status | Pairs |
| --- | ---: |
| `not-collected` | 29 |
| `primary-source-unchecked` | 1 |
| `not-disclosed` | 0 |
| `not-applicable` | 9 |

## Evidence maturity

| Level | Meaning | Companies |
| --- | --- | ---: |
| L0 | legacy content only | 0 |
| L1 | company-level Sources | 0 |
| L2 | category-direct Sources | 0 |
| L3 | Claim + Evidence | 0 |
| L4 | Claim + Evidence + Locator | 100 |

A/B/C/D/Eを別集計した結果：

- Company-level Sourceあり: 100 companies
- Category-direct Sourceあり: 1060 pairs
- Claim-level Evidence Bindingあり: 1060 pairs
- Structured Locatorあり: 1060 pairs
- Freeze Schemaでそのまま移行可能: 1060 pairs

## Field-level legacy provenance

| Field | Content present | Direct evidence | Claim binding | Migration candidate | Evidence gap |
| --- | ---: | ---: | ---: | ---: | ---: |
| `summary` | 100 | 100 | 100 | 0 | 0 |
| `aiRole` | 100 | 100 | 100 | 0 | 0 |
| `products` | 100 | 100 | 100 | 0 | 0 |
| `strengths` | 100 | 100 | 100 | 0 | 0 |
| `risks` | 100 | 100 | 100 | 0 | 0 |

## Source quality

- Registry records / unique Sources: 1042 / 1040
- Company `sourceIds` references / resolved: 121 / 121
- Financial Source references / resolved: 546 / 546
- Orphan Source references: 0
- Company/source mismatches: 0
- Compatible duplicate Source IDs: 2
- Conflicting duplicate Source IDs: 0
- Duplicate URLs across distinct IDs: 23
- `publishedAt: null`: 329 unique Sources
- stale-ish (publishedAtがdataAsOfより730日超前): 8 unique Sources

### Locator audit

Bindings 1063 / valid Locators 1063 / missing 0 / invalid 0。

| Locator field | Uses |
| --- | ---: |
| `page` | 230 |
| `section` | 1014 |
| `heading` | 1048 |
| `table` | 2 |
| `note` | 0 |
| `anchor` | 0 |
| `quotedLabel` | 1035 |

## Pilot baseline

Pilot 5社はFreeze baselineを変更せず、既存55 Coverage Recordと整合する。

| Company | Complete | Partial | Not-started | Claims | Evidence | Locators | Maturity |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Applied Materials（アプライド・マテリアルズ） | 4 | 7 | 0 | 11 | 11 | 11 | L4 |
| フジクラ | 4 | 7 | 0 | 11 | 11 | 11 | L4 |
| NVIDIA（エヌビディア） | 4 | 5 | 2 | 9 | 9 | 9 | L4 |
| TSMC（台湾積体電路製造） | 5 | 6 | 0 | 11 | 12 | 12 | L4 |
| Vertiv（ヴァーティブ） | 4 | 7 | 0 | 10 | 10 | 10 | L4 |

## Priority A companies

`amd`, `arista`, `arm`, `broadcom`, `cadence`, `ciena`, `cisco`, `credo`, `keyence`, `lasertec`, `marvell`, `mediatek`, `mobileye`, `monolithic-power`, `qualcomm`, `synopsys`

PriorityはCoverage不足を主軸に、既存のAI重要度signal、複数Categoryへ使える一次Source、legacy migration候補を補助軸として決定した。会社規模・株価は使用していない。

## Priority B companies

`advantest`, `air-liquide`, `ajinomoto-fine-techno`, `amkor`, `analog-devices`, `aptiv`, `ase-technology`, `bosch`, `canon`, `carrier`, `coherent`, `denso`, `disco`, `eaton`, `entegris`, `equinix`, `fanuc`, `furukawa-electric`, `ge-vernova`, `globalfoundries`, `globalwafers`, `hanmi-semiconductor`, `hexagon`, `ibiden`, `infineon`, `intel`, `jcet`, `johnson-controls`, `kinsus`, `kioxia`, `kokusai-electric`, `lam-research`, `legrand`, `linde`, `micron`, `mitsubishi-electric`, `nan-ya-pcb`, `nikon`, `nvent`, `nxp`, `omron`, `onsemi`, `renesas`, `resonac-holdings`, `rohm`, `samsung-electronics`, `sandisk`, `schneider-electric`, `screen-holdings`, `seagate`, `shin-etsu-chemical`, `shinko-electric`, `siemens-energy`, `sk-hynix`, `smc`, `stmicroelectronics`, `sumco`, `sumitomo-electric`, `tesla`, `texas-instruments`, `tokyo-electron`, `trane-technologies`, `umc`, `unimicron`, `western-digital`, `yaskawa`

## Priority C companies

`abb`, `amphenol`, `applied-materials`, `asm-international`, `asml`, `asmpt`, `besi`, `corning`, `digital-realty`, `fujikura`, `kla`, `lumentum`, `nvidia`, `smic`, `te-connectivity`, `tower-semiconductor`, `tsmc`, `vertiv`

## Top evidence gaps

| Category | Not-started | Partial |
| --- | ---: | ---: |
| `capacity-expansion` | 24 | 73 |
| `manufacturing-facilities` | 15 | 72 |
| `ai-infrastructure-role` | 0 | 95 |
| `company-overview` | 0 | 1 |
| `competitive-positioning` | 0 | 100 |
| `customer-end-market` | 0 | 100 |
| `products` | 0 | 0 |
| `risks` | 0 | 100 |
| `strategy` | 0 | 100 |
| `technology` | 0 | 99 |
| `value-chain-position` | 0 | 0 |

## Migration candidates

Legacy contentとcompany-level一次Sourceがあり、Claim-level Evidence Bindingが未作成のpair。直接移行を保証せず、Category・Claim type・Locatorの人手reviewを必須とする。

| Category | Candidate pairs |
| --- | ---: |
| `company-overview` | 0 |
| `ai-infrastructure-role` | 0 |
| `products` | 0 |
| `technology` | 0 |
| `value-chain-position` | 0 |
| `manufacturing-facilities` | 0 |
| `capacity-expansion` | 0 |
| `customer-end-market` | 0 |
| `competitive-positioning` | 0 |
| `strategy` | 0 |
| `risks` | 0 |

## Next recommended batch

更新後のaudit結果から、将来の一次資料補強候補を8社に限定した。この監査は次Batchを開始しない。

| Company | Reasons |
| --- | --- |
| AMD（アドバンスト・マイクロ・デバイセズ） | Coverage gap: 2 not-started / 6 partial; AI Infrastructure importance aid: 5/5; Source leverage: 2 broad primary Sources; Migration ease: 0 legacy-field candidates |
| Arista Networks（アリスタ・ネットワークス） | Coverage gap: 2 not-started / 6 partial; AI Infrastructure importance aid: 5/5; Source leverage: 2 broad primary Sources; Migration ease: 0 legacy-field candidates |
| Arm（アーム） | Coverage gap: 2 not-started / 6 partial; AI Infrastructure importance aid: 5/5; Source leverage: 2 broad primary Sources; Migration ease: 0 legacy-field candidates |
| Ciena（シエナ） | Coverage gap: 2 not-started / 6 partial; AI Infrastructure importance aid: 5/5; Source leverage: 2 broad primary Sources; Migration ease: 0 legacy-field candidates |
| Cisco（シスコ） | Coverage gap: 2 not-started / 6 partial; AI Infrastructure importance aid: 5/5; Source leverage: 2 broad primary Sources; Migration ease: 0 legacy-field candidates |
| Credo（クレド） | Coverage gap: 2 not-started / 6 partial; AI Infrastructure importance aid: 5/5; Source leverage: 2 broad primary Sources; Migration ease: 0 legacy-field candidates |
| Marvell Technology（マーベル・テクノロジー） | Coverage gap: 2 not-started / 6 partial; AI Infrastructure importance aid: 5/5; Source leverage: 2 broad primary Sources; Migration ease: 0 legacy-field candidates |
| Cadence（ケイデンス） | Coverage gap: 2 not-started / 6 partial; AI Infrastructure importance aid: 4/5; Source leverage: 2 broad primary Sources; Migration ease: 0 legacy-field candidates |

## Company table

| Company | Maturity | Complete | Partial | Not-started | Sources | Claims | Evidence | Locators | Priority |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| ABB（エービービー） | L4 | 4 | 7 | 0 | 1 | 11 | 11 | 11 | C |
| アドバンテスト | L4 | 3 | 8 | 0 | 2 | 11 | 11 | 11 | B |
| Air Liquide（エア・リキード） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| 味の素ファインテクノ | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| AMD（アドバンスト・マイクロ・デバイセズ） | L4 | 3 | 6 | 2 | 1 | 9 | 9 | 9 | A |
| Amkor Technology（アムコー・テクノロジー） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| Amphenol（アンフェノール） | L4 | 4 | 7 | 0 | 1 | 11 | 11 | 11 | C |
| Analog Devices（アナログ・デバイセズ） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| Applied Materials（アプライド・マテリアルズ） | L4 | 4 | 7 | 0 | 2 | 11 | 11 | 11 | C |
| Aptiv（アプティブ） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| Arista Networks（アリスタ・ネットワークス） | L4 | 3 | 6 | 2 | 2 | 9 | 9 | 9 | A |
| Arm（アーム） | L4 | 3 | 6 | 2 | 1 | 9 | 9 | 9 | A |
| ASE Technology（ASEテクノロジー） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| ASM International（ASMインターナショナル） | L4 | 4 | 7 | 0 | 1 | 11 | 11 | 11 | C |
| ASML（エーエスエムエル） | L4 | 4 | 7 | 0 | 2 | 11 | 11 | 11 | C |
| ASMPT（エーエスエムピーティー） | L4 | 4 | 6 | 1 | 1 | 10 | 10 | 10 | C |
| Besi（BEセミコンダクター・インダストリーズ） | L4 | 4 | 7 | 0 | 1 | 11 | 11 | 11 | C |
| Bosch（ボッシュ） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| Broadcom（ブロードコム） | L4 | 3 | 7 | 1 | 2 | 10 | 10 | 10 | A |
| Cadence（ケイデンス） | L4 | 3 | 6 | 2 | 1 | 9 | 9 | 9 | A |
| キヤノン | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| Carrier（キャリア） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| Ciena（シエナ） | L4 | 3 | 6 | 2 | 1 | 9 | 9 | 9 | A |
| Cisco（シスコ） | L4 | 3 | 6 | 2 | 1 | 9 | 9 | 9 | A |
| Coherent（コヒレント） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| Corning（コーニング） | L4 | 4 | 7 | 0 | 1 | 11 | 11 | 11 | C |
| Credo（クレド） | L4 | 3 | 6 | 2 | 1 | 9 | 9 | 9 | A |
| デンソー | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| Digital Realty（デジタル・リアルティ） | L4 | 4 | 7 | 0 | 1 | 11 | 11 | 11 | C |
| ディスコ | L4 | 3 | 8 | 0 | 2 | 11 | 11 | 11 | B |
| Eaton（イートン） | L4 | 3 | 8 | 0 | 2 | 11 | 11 | 11 | B |
| Entegris（インテグリス） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| Equinix（エクイニクス） | L4 | 3 | 8 | 0 | 2 | 11 | 11 | 11 | B |
| ファナック | L4 | 3 | 8 | 0 | 2 | 11 | 11 | 11 | B |
| フジクラ | L4 | 4 | 7 | 0 | 1 | 11 | 11 | 11 | C |
| 古河電気工業 | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| GE Vernova（GEベルノバ） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| GlobalFoundries（グローバルファウンドリーズ） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| GlobalWafers（グローバルウェーハズ） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| HANMI Semiconductor（ハンミ・セミコンダクター） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| Hexagon（ヘキサゴン） | L4 | 3 | 7 | 1 | 1 | 10 | 10 | 10 | B |
| イビデン | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| Infineon（インフィニオン） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| Intel（インテル） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| JCET（長電科技） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| Johnson Controls（ジョンソンコントロールズ） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| キーエンス | L4 | 3 | 6 | 2 | 1 | 9 | 9 | 9 | A |
| Kinsus（景碩科技） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| キオクシアホールディングス | L4 | 3 | 8 | 0 | 2 | 11 | 11 | 11 | B |
| KLA（ケーエルエー） | L4 | 4 | 7 | 0 | 2 | 11 | 11 | 11 | C |
| KOKUSAI ELECTRIC（国際電気） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| Lam Research（ラムリサーチ） | L4 | 3 | 8 | 0 | 2 | 11 | 11 | 11 | B |
| レーザーテック | L4 | 3 | 7 | 1 | 1 | 10 | 10 | 10 | A |
| Legrand（ルグラン） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| Linde（リンデ） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| Lumentum（ルメンタム） | L4 | 4 | 7 | 0 | 1 | 11 | 11 | 11 | C |
| Marvell Technology（マーベル・テクノロジー） | L4 | 3 | 6 | 2 | 1 | 9 | 9 | 9 | A |
| MediaTek（メディアテック） | L4 | 3 | 6 | 2 | 1 | 9 | 9 | 9 | A |
| Micron Technology（マイクロン・テクノロジー） | L4 | 3 | 8 | 0 | 2 | 11 | 11 | 11 | B |
| 三菱電機 | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| Mobileye（モービルアイ） | L4 | 3 | 6 | 2 | 1 | 9 | 9 | 9 | A |
| Monolithic Power Systems（モノリシック・パワー・システムズ） | L4 | 3 | 6 | 2 | 1 | 9 | 9 | 9 | A |
| Nan Ya PCB（南亜電路板） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| ニコン | L4 | 3 | 7 | 1 | 1 | 10 | 10 | 10 | B |
| nVent（エヌベント） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| NVIDIA（エヌビディア） | L4 | 4 | 5 | 2 | 4 | 9 | 9 | 9 | C |
| NXP Semiconductors（NXPセミコンダクターズ） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| オムロン | L4 | 3 | 7 | 1 | 1 | 10 | 10 | 10 | B |
| onsemi（オンセミ） | L4 | 3 | 7 | 1 | 1 | 10 | 10 | 10 | B |
| Qualcomm（クアルコム） | L4 | 3 | 6 | 2 | 1 | 9 | 9 | 9 | A |
| ルネサス エレクトロニクス | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| レゾナック・ホールディングス | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| ローム | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| Samsung Electronics（サムスン電子） | L4 | 3 | 8 | 0 | 2 | 11 | 11 | 11 | B |
| Sandisk（サンディスク） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| Schneider Electric（シュナイダーエレクトリック） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| SCREENホールディングス | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| Seagate（シーゲイト） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| 信越化学工業 | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| 新光電気工業 | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| Siemens Energy（シーメンス・エナジー） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| SK hynix（SKハイニックス） | L4 | 3 | 8 | 0 | 2 | 11 | 11 | 11 | B |
| SMC | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| SMIC（中芯国際） | L4 | 5 | 6 | 0 | 1 | 11 | 11 | 11 | C |
| STMicroelectronics（STマイクロエレクトロニクス） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| SUMCO | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| 住友電気工業 | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| Synopsys（シノプシス） | L4 | 3 | 6 | 2 | 1 | 9 | 9 | 9 | A |
| TE Connectivity（TEコネクティビティ） | L4 | 4 | 7 | 0 | 1 | 11 | 11 | 11 | C |
| Tesla（テスラ） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| Texas Instruments（テキサス・インスツルメンツ） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| 東京エレクトロン | L4 | 3 | 8 | 0 | 2 | 13 | 13 | 13 | B |
| Tower Semiconductor（タワーセミコンダクター） | L4 | 5 | 6 | 0 | 1 | 11 | 11 | 11 | C |
| Trane Technologies（トレイン・テクノロジーズ） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| TSMC（台湾積体電路製造） | L4 | 5 | 6 | 0 | 2 | 11 | 12 | 12 | C |
| UMC（聯華電子） | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |
| Unimicron（欣興電子） | L4 | 3 | 7 | 1 | 1 | 10 | 10 | 10 | B |
| Vertiv（ヴァーティブ） | L4 | 4 | 7 | 0 | 2 | 10 | 10 | 10 | C |
| Western Digital（ウエスタンデジタル） | L4 | 3 | 7 | 1 | 1 | 10 | 10 | 10 | B |
| 安川電機 | L4 | 3 | 8 | 0 | 1 | 11 | 11 | 11 | B |

## Audit freshness and boundaries

- `python scripts/audit-company-evidence-coverage.py --write` でJSON/Markdownを再生成する。
- CIは `--check` でinput digestと完全な生成物一致を確認する。Coverageの低さ自体はfailureにしない。
- 汎用IR、決算Source、legacy本文だけではCategoryをcompleteにしない。
- Evidence shardにCoverage Recordがない会社の`not-started`理由は、dataset状態として安全な`not-collected`に限定する。`not-disclosed` / `not-applicable`は推定しない。
- Batch 01はArm / ASMLのCompany Evidenceと必要最小限のShared Source / pending Source Policyのみを追加し、company JSON、financial data、facilities、relationshipsは変更しない。
