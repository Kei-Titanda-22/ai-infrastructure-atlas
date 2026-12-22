# 191社財務品質監査

データ基準日: **2026-12-22**

入力SHA-256: `cb1ed55d3263f735ba6c6208cb58870726b99ff2a884ba25574ded23e7ab4324`

生成: `python scripts/audit-financial-quality.py --write`

このレポートは財務値を書き換えず、正規化履歴の検証状態、欠損、FCF/Capex充足、定義差、比較上の特殊要因を機械的に可視化する。自由記述の `basis` を明示ルールで分類し、安全に分類できない値は `unclassified` のまま残す。JSON版には全期間の判定を収録する。

## 全体サマリー

| 項目 | 件数 |
| --- | ---: |
| 企業 | 191 |
| 期間 | 1526 |
| 指標 | 7630 |
| cash-flow override | 12 |

## 指標の検証状態

| 分類 | 件数 | 定義 |
| --- | ---: | --- |
| `verified` | 4935 | 一次資料と値・算式を検証済み |
| `source-linked` | 3 | Sourceに紐付くがverifiedではない値 |
| `needs-review` | 0 | 値はあるが再確認が必要 |
| `missing` | 2692 | 欠損理由ステータスを持つ値なし指標 |

## FCF / Capex充足

| 分類 | 件数 | 定義 |
| --- | ---: | --- |
| `both-present` | 181 | FCF and Capex both have values |
| `fcf-missing-only` | 0 | FCF is missing while Capex has a value |
| `capex-missing-only` | 0 | Capex is missing while FCF has a value |
| `both-missing` | 1345 | FCF and Capex are both missing |

## Capex定義

| 分類 | 件数 | 定義 |
| --- | ---: | --- |
| `gross-productive-assets-cash-purchases` | 8 | Primary-source-reviewed gross cash purchases of productive assets under SEC XBRL PaymentsToAcquireProductiveAssets; taxonomy scope includes PP&E, software, and other intangible assets |
| `gross-ppe-cash-purchases` | 14 | Primary-source-reviewed gross cash purchases of PP&E, including SEC XBRL PaymentsToAcquirePropertyPlantAndEquipment and reviewed property/PP&E capital improvements reported under PaymentsForCapitalImprovements |
| `gross-ppe` | 49 | Gross/standard cash PP&E expenditure; no net, intangible, broader-asset, or real-estate qualifier detected |
| `ppe-plus-intangible` | 74 | PP&E plus intangible assets or capitalized software/development |
| `company-reported-cash-capex` | 2 | A primary-source-reviewed company cash-Capex outflow whose underlying PP&E versus PP&E-plus-intangible asset scope is not separately disclosed |
| `broader-non-current-assets` | 4 | A broader non-current/fixed/long-term asset cash-investment line |
| `net-capex` | 28 | Capex or PP&E cash spending disclosed on a net basis |
| `reit-or-real-estate-investment` | 13 | REIT or investment-property/real-estate investment definition |
| `not-collected` | 1334 | No Capex value is collected and no REIT/real-estate definition supersedes the missing classification |
| `unclassified` | 0 | A value exists, but basis text does not safely map to another definition category |

## Operating Profit定義

| 分類 | 件数 | 定義 |
| --- | ---: | --- |
| `direct-gaap-ifrs-operating-income` | 1225 | Direct reported GAAP/IFRS operating income/profit/loss/earnings |
| `ebit` | 2 | Reported EBIT used as the operating-profit measure |
| `reconstructed-operating-income` | 26 | Atlas reconstructs operating income from reported operating line items |
| `source-linked` | 1 | Value is retained as source-linked rather than verified |
| `special-case` | 272 | Missing, period-derived, or otherwise not safely classified as a direct reported measure |

## Adjusted / Non-GAAP FCF判定

| 分類 | 件数 | 定義 |
| --- | ---: | --- |
| `atlas-formula-aligned` | 8 | Adjusted/Non-GAAP label is present, but the disclosed formula is operating cash flow minus the same cash-Capex scope used by Atlas |
| `atlas-definition-difference` | 0 | Adjusted/Non-GAAP FCF includes a definition difference such as sale proceeds, net Capex, incentives, or an additional scope component |
| `unresolved` | 0 | Adjusted/Non-GAAP FCF is populated but basis text does not close the formula safely |
| `not-applicable` | 1518 | The record is not a populated company-reported adjusted/Non-GAAP FCF |

## 特殊比較フラグ

| フラグ | 期間数 | 定義 |
| --- | ---: | --- |
| `goodwill-impairment` | 10 | Reported result includes or discusses goodwill impairment |
| `discontinued-operations` | 35 | Continuing/discontinued-operation boundaries affect comparison |
| `non-consolidated-subsidiary` | 2 | Non-consolidated subsidiary company-only disclosure |
| `reit` | 9 | REIT financial/capital-investment structure |
| `reconstructed-operating-income` | 26 | Operating income is reconstructed |
| `net-basis-capex` | 28 | Capex is disclosed on a net basis |
| `broad-capex` | 10 | Capex uses a broader non-current-asset definition |
| `ppe-only` | 64 | Cash Capex is limited to PP&E and excludes separately classified intangible-asset purchases |
| `continuing-operations-scope` | 2 | Operating cash flow, cash Capex, and Atlas FCF are primary-source-reviewed on a continuing-operations scope, with discontinued-operation cash flows presented separately |
| `asset-scope-unresolved` | 2 | The company-reported cash-Capex outflow is classified, but primary sources do not close whether the asset scope is PP&E only or PP&E plus intangible assets; Atlas gross cash Capex remains review-required |
| `rounded-source-value` | 2 | The stored JPY million value is a unit conversion from a company source reported in 0.1 billion JPY increments, not a precise JPY million cash-flow fact |
| `informal-comparative-source` | 2 | The value comes from an issuer-prepared informal comparative cash-flow overview because no formal quarterly cash-flow statement was prepared |
| `continuing-operations-cfo-reconstructed` | 1 | Continuing-operations operating cash flow is reconstructed from consolidated operating cash flow and separately disclosed discontinued-operation operating cash flow; this is reviewed scope provenance, not a scope mismatch |
| `government-incentive-excluded-from-fcf` | 2 | Government-incentive cash proceeds are disclosed separately from gross cash Capex and are excluded from the stored Atlas FCF, even when the company adds them to its Non-GAAP FCF |
| `government-incentive-netting-unresolved` | 1 | Company policy permits government incentives to be netted against PP&E additions, but the period-specific netting amount is not disclosed; the source-verified value is retained while Atlas gross cash Capex remains unresolved |
| `company-fcf-formula-includes-asset-sale-proceeds` | 2 | Company FCF formula adds PP&E sale proceeds; the reviewed period has zero proceeds, so the stored Atlas value is unaffected |
| `company-net-capex-fcf-not-used` | 2 | The company FCF formula uses net Capex after PP&E sale proceeds, while Atlas retains gross PP&E cash purchases and excludes sale proceeds from FCF |
| `adjusted-company-fcf-not-used` | 2 | The company reports an adjusted FCF based on adjusted operating cash flow, but Atlas retains GAAP operating cash flow minus gross cash Capex |
| `company-reported-fcf` | 16 | FCF value comes from a company-reported measure |
| `non-gaap-fcf-atlas-formula-aligned` | 8 | Adjusted/Non-GAAP wording is present, but the disclosed formula matches Atlas FCF scope |
| `fcf-atlas-definition-difference` | 0 | FCF uses a definition that differs from Atlas gross cash-Capex normalization |
| `adjusted-or-non-gaap-fcf-unresolved` | 0 | Adjusted/Non-GAAP FCF formula cannot be closed from current basis text |
| `cash-flow-inputs-missing` | 8 | A populated FCF record does not have complete cashFlowInputs |
| `fcf-capex-scope-mismatch` | 0 | The populated FCF subtracts a cash-investment component outside the stored Capex value's scope |
| `derived-single-quarter` | 28 | A single-quarter value is derived from cumulative periods |
| `unclassified-capex-definition` | 0 | A populated Capex value remains definition-unclassified |
| `special-operating-profit-definition` | 272 | Operating-profit definition is classified as a special case |

## 要確認キュー

- source-linked: `ajinomoto-fine-techno-fy2025` (revenue, operatingProfit, operatingMargin)
- needs-review: なし
- FCF/Capex片側欠損: なし
- Capex定義未分類: なし
- Non-GAAP表記・Atlas算式一致（値変更対象外）: `amd-q2-2025`, `amd-q1-2026`, `amd-q2-2026`, `asml-q2-2025`, `asml-q3-2025`, `asml-q4-2025`, `asml-q1-2026`, `asml-q2-2026`
- Atlas定義差あり（一次資料再確認）: なし
- adjusted / Non-GAAP算式未解決: なし
- cashFlowInputs未登録（FCF値あり）: `amd-q2-2025`, `amd-q1-2026`, `amd-q2-2026`, `asml-q2-2025`, `asml-q3-2025`, `asml-q4-2025`, `asml-q1-2026`, `asml-q2-2026`
- FCF/Capex scope mismatch: なし
- Atlas gross cash Capex未解決: `analog-devices-q3-fy2026` (company-discloses-additions-to-ppe-net, quarterly-government-incentive-netting-not-disclosed; evidence: filing-analog-devices-2026-q3-fy2026-10q, filing-analog-devices-2025-fy2025-10k), `shin-etsu-chemical-q1-fy2025` (formal-quarterly-cash-flow-statement-not-prepared, ppe-versus-ppe-plus-intangible-scope-not-disclosed; evidence: results-shin-etsu-2026-07-24-q1-fy2026), `shin-etsu-chemical-q1-fy2026` (formal-quarterly-cash-flow-statement-not-prepared, ppe-versus-ppe-plus-intangible-scope-not-disclosed; evidence: results-shin-etsu-2026-07-24-q1-fy2026)

## 会社別監査

V/S/R/M = verified / source-linked / needs-review / missing。CF列は FCF+Capex両方あり / FCFのみ欠損 / Capexのみ欠損 / 両方欠損。

| companyId | 企業 | 期間 | V | S | R | M | CF両方 | FCF欠 | Capex欠 | 両方欠 | 特殊フラグ |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| aaon | エーエーオン | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | — |
| abb | ABB（エービービー） | 6 | 22 | 0 | 0 | 8 | 2 | 0 | 0 | 4 | discontinued-operations |
| acm-research | エーシーエム・リサーチ | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | special-operating-profit-definition |
| adeka | 株式会社ＡＤＥＫＡ | 2 | 6 | 0 | 0 | 4 | 0 | 0 | 0 | 2 | — |
| advanced-energy | アドバンスト・エナジー | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | discontinued-operations |
| advantest | アドバンテスト | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | — |
| aehr-test | エアー・テスト・システムズ | 11 | 33 | 0 | 0 | 22 | 0 | 0 | 0 | 11 | special-operating-profit-definition |
| air-liquide | Air Liquide（エア・リキード） | 2 | 10 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | — |
| air-products | エア・プロダクツ | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | special-operating-profit-definition |
| aixtron | アイクストロン | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | — |
| ajinomoto-fine-techno | 味の素ファインテクノ | 2 | 3 | 3 | 0 | 4 | 0 | 0 | 0 | 2 | non-consolidated-subsidiary |
| alibaba | アリババ | 2 | 6 | 0 | 0 | 4 | 0 | 0 | 0 | 2 | special-operating-profit-definition |
| alphabet | アルファベット | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | — |
| amazon | アマゾン | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | — |
| amd | AMD（アドバンスト・マイクロ・デバイセズ） | 7 | 27 | 0 | 0 | 8 | 3 | 0 | 0 | 4 | reconstructed-operating-income, ppe-only, company-reported-fcf, non-gaap-fcf-atlas-formula-aligned, cash-flow-inputs-missing |
| american-tower | アメリカン・タワー | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | special-operating-profit-definition |
| amkor | Amkor Technology（アムコー・テクノロジー） | 7 | 21 | 0 | 0 | 14 | 0 | 0 | 0 | 7 | special-operating-profit-definition |
| amphenol | Amphenol（アンフェノール） | 7 | 25 | 0 | 0 | 10 | 2 | 0 | 0 | 5 | ppe-only, special-operating-profit-definition |
| analog-devices | Analog Devices（アナログ・デバイセズ） | 8 | 28 | 0 | 0 | 12 | 2 | 0 | 0 | 6 | reconstructed-operating-income, net-basis-capex, ppe-only, government-incentive-netting-unresolved |
| applied-materials | Applied Materials（アプライド・マテリアルズ） | 8 | 28 | 0 | 0 | 12 | 2 | 0 | 0 | 6 | reconstructed-operating-income, ppe-only |
| applied-optoelectronics | アプライド・オプトエレクトロニクス | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | — |
| aptiv | Aptiv（アプティブ） | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | goodwill-impairment, broad-capex, special-operating-profit-definition |
| arista | Arista Networks（アリスタ・ネットワークス） | 7 | 21 | 0 | 0 | 14 | 0 | 0 | 0 | 7 | — |
| arm | Arm（アーム） | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | ppe-only |
| ase-technology | ASE Technology（ASEテクノロジー） | 7 | 27 | 0 | 0 | 8 | 3 | 0 | 0 | 4 | net-basis-capex, special-operating-profit-definition |
| asm-international | ASM International（ASMインターナショナル） | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | — |
| asml | ASML（エーエスエムエル） | 7 | 31 | 0 | 0 | 4 | 5 | 0 | 0 | 2 | company-reported-fcf, non-gaap-fcf-atlas-formula-aligned, cash-flow-inputs-missing |
| asmpt | ASMPT（エーエスエムピーティー） | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | discontinued-operations |
| asustek | 華碩電腦股份有限公司 | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | — |
| at-and-s | AT&S | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | — |
| atlas-copco | アトラスコプコ | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | — |
| bel-fuse | ベル・フューズ | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | special-operating-profit-definition |
| belden | ベルデン | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | special-operating-profit-definition |
| besi | Besi（BEセミコンダクター・インダストリーズ） | 8 | 28 | 0 | 0 | 12 | 2 | 0 | 0 | 6 | — |
| bosch | Bosch（ボッシュ） | 2 | 10 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | broad-capex |
| broadcom | Broadcom（ブロードコム） | 8 | 30 | 0 | 0 | 10 | 3 | 0 | 0 | 5 | ppe-only |
| cadence | Cadence（ケイデンス） | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | ppe-only |
| camtek | カムテック | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | special-operating-profit-definition |
| canon | キヤノン | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | special-operating-profit-definition |
| carrier | Carrier（キャリア） | 7 | 25 | 0 | 0 | 10 | 2 | 0 | 0 | 5 | discontinued-operations |
| celestica | セレスティカ | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | special-operating-profit-definition |
| chipbond | 頎邦科技股份有限公司 | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | — |
| chipmos | 南茂科技股份有限公司 | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | — |
| ciena | Ciena（シエナ） | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | — |
| cisco | Cisco（シスコ） | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | special-operating-profit-definition |
| cognex | コグネックス | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | — |
| coherent | Coherent（コヒレント） | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | ppe-only |
| cohu | コヒュー | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | special-operating-profit-definition |
| comfort-systems-usa | コンフォート・システムズUSA | 10 | 30 | 0 | 0 | 20 | 0 | 0 | 0 | 10 | — |
| compal | 仁寶電腦工業股份有限公司 | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | — |
| corning | Corning（コーニング） | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | ppe-only, adjusted-company-fcf-not-used |
| credo | Credo（クレド） | 10 | 34 | 0 | 0 | 16 | 2 | 0 | 0 | 8 | ppe-only |
| dai-nippon-printing | 大日本印刷 | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | derived-single-quarter |
| daikin | ダイキン工業 | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | — |
| dell-technologies | デル・テクノロジーズ | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | — |
| delta-electronics | 台達電子工業股份有限公司 | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | — |
| denka | デンカ | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | — |
| denso | デンソー | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | special-operating-profit-definition |
| digital-realty | Digital Realty（デジタル・リアルティ） | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | — |
| disco | ディスコ | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | — |
| eaton | Eaton（イートン） | 7 | 25 | 0 | 0 | 10 | 2 | 0 | 0 | 5 | reconstructed-operating-income, ppe-only, special-operating-profit-definition |
| emcor | エムコア | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | discontinued-operations, special-operating-profit-definition |
| entegris | Entegris（インテグリス） | 7 | 29 | 0 | 0 | 6 | 4 | 0 | 0 | 3 | ppe-only |
| equinix | Equinix（エクイニクス） | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | reit |
| ericsson | エリクソン | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | — |
| fabrinet | ファブリネット | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | special-operating-profit-definition |
| fanuc | ファナック | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | ppe-only, special-operating-profit-definition |
| ferrotec | 株式会社フェローテック | 2 | 6 | 0 | 0 | 4 | 0 | 0 | 0 | 2 | — |
| flex | フレックス | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | discontinued-operations |
| formfactor | フォームファクター | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | special-operating-profit-definition |
| fujifilm | 富士フイルムホールディングス | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | — |
| fujikura | フジクラ | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | special-operating-profit-definition |
| furukawa-electric | 古河電気工業 | 10 | 30 | 0 | 0 | 20 | 0 | 0 | 0 | 10 | reconstructed-operating-income, special-operating-profit-definition |
| ge-vernova | GE Vernova（GEベルノバ） | 7 | 21 | 0 | 0 | 14 | 0 | 0 | 0 | 7 | special-operating-profit-definition |
| gigabyte | 技嘉科技股份有限公司 | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | — |
| globalfoundries | GlobalFoundries（グローバルファウンドリーズ） | 7 | 25 | 0 | 0 | 10 | 2 | 0 | 0 | 5 | — |
| globalwafers | GlobalWafers（グローバルウェーハズ） | 7 | 25 | 0 | 0 | 10 | 2 | 0 | 0 | 5 | ppe-only |
| hamamatsu-photonics | 浜松ホトニクス | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | — |
| hanmi-semiconductor | HANMI Semiconductor（ハンミ・セミコンダクター） | 8 | 28 | 0 | 0 | 12 | 2 | 0 | 0 | 6 | special-operating-profit-definition |
| hewlett-packard-enterprise | ヒューレット・パッカード・エンタープライズ | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | special-operating-profit-definition |
| hexagon | Hexagon（ヘキサゴン） | 10 | 34 | 0 | 0 | 16 | 2 | 0 | 0 | 8 | net-basis-capex |
| hirose-electric | ヒロセ電機株式会社 | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | — |
| hon-hai | 鴻海精密工業股份有限公司 | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | — |
| horiba | 堀場製作所 | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | — |
| hoya | HOYA | 4 | 12 | 0 | 0 | 8 | 0 | 0 | 0 | 4 | — |
| hp-inc | エイチピー | 10 | 30 | 0 | 0 | 20 | 0 | 0 | 0 | 10 | special-operating-profit-definition |
| hubbell | ハベル | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | special-operating-profit-definition |
| ibiden | イビデン | 7 | 25 | 0 | 0 | 10 | 2 | 0 | 0 | 5 | ppe-only |
| ichor | アイコア・ホールディングス | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | — |
| inficon | インフィコン | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | — |
| infineon | Infineon（インフィニオン） | 10 | 34 | 0 | 0 | 16 | 2 | 0 | 0 | 8 | — |
| intel | Intel（インテル） | 7 | 21 | 0 | 0 | 14 | 0 | 0 | 0 | 7 | reconstructed-operating-income |
| inventec | 英業達股份有限公司 | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | — |
| ipg-photonics | IPGフォトニクス | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | — |
| iron-mountain | アイアン・マウンテン | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | special-operating-profit-definition |
| jabil | ジェイビル | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | special-operating-profit-definition |
| japan-aviation-electronics | 日本航空電子工業 | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | derived-single-quarter, special-operating-profit-definition |
| jcet | JCET（長電科技） | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | broad-capex |
| johnson-controls | Johnson Controls（ジョンソンコントロールズ） | 10 | 34 | 0 | 0 | 16 | 2 | 0 | 0 | 8 | discontinued-operations, reconstructed-operating-income, broad-capex, continuing-operations-scope, special-operating-profit-definition |
| kanto-denka-kogyo | 関東電化工業 | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | — |
| keyence | キーエンス | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | special-operating-profit-definition |
| kinsus | Kinsus（景碩科技） | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | — |
| kioxia | キオクシアホールディングス | 8 | 38 | 0 | 0 | 2 | 7 | 0 | 0 | 1 | derived-single-quarter, special-operating-profit-definition |
| kla | KLA（ケーエルエー） | 7 | 25 | 0 | 0 | 10 | 2 | 0 | 0 | 5 | reconstructed-operating-income, ppe-only |
| kokusai-electric | KOKUSAI ELECTRIC（国際電気） | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | special-operating-profit-definition |
| kyec | 京元電子股份有限公司 | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | special-operating-profit-definition |
| lam-research | Lam Research（ラムリサーチ） | 9 | 37 | 0 | 0 | 8 | 5 | 0 | 0 | 4 | — |
| lasertec | レーザーテック | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | — |
| legrand | Legrand（ルグラン） | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | — |
| lenovo | レノボ | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | special-operating-profit-definition |
| linde | Linde（リンデ） | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | ppe-only |
| lite-on | 光寶科技股份有限公司 | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | special-operating-profit-definition |
| lumentum | Lumentum（ルメンタム） | 9 | 29 | 0 | 0 | 16 | 2 | 0 | 0 | 7 | ppe-only, special-operating-profit-definition |
| marvell | Marvell Technology（マーベル・テクノロジー） | 7 | 21 | 0 | 0 | 14 | 0 | 0 | 0 | 7 | — |
| mediatek | MediaTek（メディアテック） | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | — |
| meta-platforms | メタ・プラットフォームズ | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | — |
| micron | Micron Technology（マイクロン・テクノロジー） | 9 | 29 | 0 | 0 | 16 | 1 | 0 | 0 | 8 | reconstructed-operating-income, ppe-only |
| microsoft | マイクロソフト | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | — |
| mitsubishi-chemical-group | 三菱ケミカルグループ | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | discontinued-operations, derived-single-quarter |
| mitsubishi-electric | 三菱電機 | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | special-operating-profit-definition |
| mitsui-chemicals | 三井化学 | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | derived-single-quarter |
| mks-instruments | エムケーエス | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | special-operating-profit-definition |
| mobileye | Mobileye（モービルアイ） | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | goodwill-impairment, ppe-only |
| modine | モデクサス・ソリューションズ（旧モディーン） | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | special-operating-profit-definition |
| monolithic-power | Monolithic Power Systems（モノリシック・パワー・システムズ） | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | — |
| nan-ya-pcb | Nan Ya PCB（南亜電路板） | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | — |
| nikon | ニコン | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | — |
| nitto-denko | 日東電工 | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | — |
| nlight | エヌライト | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | — |
| nokia | ノキア | 2 | 6 | 0 | 0 | 4 | 0 | 0 | 0 | 2 | special-operating-profit-definition |
| nova | ノヴァ | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | special-operating-profit-definition |
| novanta | ノヴァンタ | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | special-operating-profit-definition |
| nvent | nVent（エヌベント） | 7 | 25 | 0 | 0 | 10 | 2 | 0 | 0 | 5 | ppe-only, company-fcf-formula-includes-asset-sale-proceeds |
| nvidia | NVIDIA（エヌビディア） | 10 | 36 | 0 | 0 | 14 | 3 | 0 | 0 | 7 | reconstructed-operating-income |
| nxp | NXP Semiconductors（NXPセミコンダクターズ） | 7 | 25 | 0 | 0 | 10 | 2 | 0 | 0 | 5 | net-basis-capex |
| omron | オムロン | 4 | 12 | 0 | 0 | 8 | 0 | 0 | 0 | 4 | discontinued-operations |
| onsemi | onsemi（オンセミ） | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | ppe-only |
| onto-innovation | オント・イノベーション | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | — |
| oracle | オラクル | 10 | 30 | 0 | 0 | 20 | 0 | 0 | 0 | 10 | special-operating-profit-definition |
| pegatron | 和碩聯合科技股份有限公司 | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | — |
| powell-industries | パウエル・インダストリーズ | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | special-operating-profit-definition |
| powertech-technology | 力成科技股份有限公司 | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | special-operating-profit-definition |
| qualcomm | Qualcomm（クアルコム） | 10 | 34 | 0 | 0 | 16 | 2 | 0 | 0 | 8 | reconstructed-operating-income, broad-capex, continuing-operations-cfo-reconstructed |
| quanta-computer | 廣達電腦股份有限公司 | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | — |
| renesas | ルネサス エレクトロニクス | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | — |
| resonac-holdings | レゾナック・ホールディングス | 6 | 18 | 0 | 0 | 12 | 0 | 0 | 0 | 6 | — |
| rohm | ローム | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | ppe-only |
| samsung-electronics | Samsung Electronics（サムスン電子） | 7 | 21 | 0 | 0 | 14 | 0 | 0 | 0 | 7 | — |
| sandisk | Sandisk（サンディスク） | 9 | 35 | 0 | 0 | 10 | 4 | 0 | 0 | 5 | goodwill-impairment, net-basis-capex, company-reported-fcf |
| sanmina | サンミナ | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | derived-single-quarter |
| sanyo-denki | 山洋電気株式会社 | 2 | 6 | 0 | 0 | 4 | 0 | 0 | 0 | 2 | — |
| schneider-electric | Schneider Electric（シュナイダーエレクトリック） | 2 | 10 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | net-basis-capex |
| screen-holdings | SCREENホールディングス | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | — |
| seagate | Seagate（シーゲイト） | 10 | 38 | 0 | 0 | 12 | 4 | 0 | 0 | 6 | ppe-only, company-reported-fcf |
| shin-etsu-chemical | 信越化学工業 | 7 | 25 | 0 | 0 | 10 | 2 | 0 | 0 | 5 | asset-scope-unresolved, rounded-source-value, informal-comparative-source |
| shinko-electric | 新光電気工業 | 8 | 28 | 0 | 0 | 12 | 2 | 0 | 0 | 6 | special-operating-profit-definition |
| siemens-energy | Siemens Energy（シーメンス・エナジー） | 10 | 34 | 0 | 0 | 16 | 2 | 0 | 0 | 8 | — |
| sk-hynix | SK hynix（SKハイニックス） | 7 | 21 | 0 | 0 | 14 | 0 | 0 | 0 | 7 | special-operating-profit-definition |
| smc | SMC | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | — |
| smic | SMIC（中芯国際） | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | derived-single-quarter |
| stella-chemifa | ステラケミファ | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | — |
| stmicroelectronics | STMicroelectronics（STマイクロエレクトロニクス） | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | net-basis-capex |
| sumco | SUMCO | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | — |
| sumitomo-bakelite | 住友ベークライト | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | — |
| sumitomo-chemical | 住友化学株式会社 | 2 | 6 | 0 | 0 | 4 | 0 | 0 | 0 | 2 | — |
| sumitomo-electric | 住友電気工業 | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | — |
| super-micro-computer | スーパー・マイクロ・コンピューター | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | — |
| synopsys | Synopsys（シノプシス） | 10 | 34 | 0 | 0 | 16 | 2 | 0 | 0 | 8 | discontinued-operations, net-basis-capex |
| te-connectivity | TE Connectivity（TEコネクティビティ） | 10 | 34 | 0 | 0 | 16 | 2 | 0 | 0 | 8 | ppe-only, company-net-capex-fcf-not-used |
| teradyne | テラダイン | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | derived-single-quarter |
| tesla | Tesla（テスラ） | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | net-basis-capex |
| texas-instruments | Texas Instruments（テキサス・インスツルメンツ） | 7 | 25 | 0 | 0 | 10 | 2 | 0 | 0 | 5 | reconstructed-operating-income, ppe-only, government-incentive-excluded-from-fcf |
| tokyo-electron | 東京エレクトロン | 9 | 41 | 0 | 0 | 4 | 7 | 0 | 0 | 2 | reconstructed-operating-income, ppe-only, derived-single-quarter, special-operating-profit-definition |
| tokyo-ohka-kogyo | 東京応化工業 | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | — |
| toppan | TOPPANホールディングス株式会社 | 2 | 6 | 0 | 0 | 4 | 0 | 0 | 0 | 2 | — |
| tower-semiconductor | Tower Semiconductor（タワーセミコンダクター） | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | net-basis-capex |
| toyo-gosei | 東洋合成工業 | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | — |
| trane-technologies | Trane Technologies（トレイン・テクノロジーズ） | 7 | 21 | 0 | 0 | 14 | 0 | 0 | 0 | 7 | — |
| tsmc | TSMC（台湾積体電路製造） | 7 | 27 | 0 | 0 | 8 | 3 | 0 | 0 | 4 | derived-single-quarter |
| ttm-technologies | TTMテクノロジーズ | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | — |
| ultra-clean | ウルトラ・クリーン | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | special-operating-profit-definition |
| umc | UMC（聯華電子） | 7 | 25 | 0 | 0 | 10 | 2 | 0 | 0 | 5 | ppe-only |
| unimicron | Unimicron（欣興電子） | 9 | 31 | 0 | 0 | 14 | 2 | 0 | 0 | 7 | — |
| ushio | ウシオ電機株式会社 | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | — |
| vat-group | VATグループ | 2 | 6 | 0 | 0 | 4 | 0 | 0 | 0 | 2 | — |
| veeco | ヴィーコ | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | special-operating-profit-definition |
| vertiv | Vertiv（ヴァーティブ） | 7 | 25 | 0 | 0 | 10 | 2 | 0 | 0 | 5 | — |
| wesco | ウェスコ | 8 | 24 | 0 | 0 | 16 | 0 | 0 | 0 | 8 | special-operating-profit-definition |
| western-digital | Western Digital（ウエスタンデジタル） | 9 | 37 | 0 | 0 | 8 | 5 | 0 | 0 | 4 | net-basis-capex, special-operating-profit-definition |
| wiwynn | 緯穎科技服務股份有限公司 | 9 | 27 | 0 | 0 | 18 | 0 | 0 | 0 | 9 | special-operating-profit-definition |
| yaskawa | 安川電機 | 8 | 28 | 0 | 0 | 12 | 2 | 0 | 0 | 6 | — |

## 運用ルール

- 財務履歴、cash-flow override、会社メタデータが変わったら `--write` でJSON/Markdownを再生成する。
- CIは `--check` で入力SHA-256と全分類を再計算し、コミット済みレポートとの差分を検出する。
- 分類は比較上の監査ラベルであり、各指標の一次根拠は引き続きレコードの `sourceId` と `basis` を正とする。
- adjusted / Non-GAAPのAtlas定義判定、`cashFlowInputs` 登録状態、FCF/Capex scope一致は独立軸として扱う。
- Capex定義の分類済み状態とAtlas gross cash Capexとしての解決状態は独立軸として扱う。`net-capex`へ分類できても、期間固有のnetting額が閉じない場合は要確認キューに残す。
- `unclassified`、`source-linked`、`needs-review` は隠さず、次の一次資料監査候補として扱う。
