# Financial quarterly coverage v0.1

- Checked at: 2026-12-02
- Registry companies: 200
- Financial-history shard manifest digest: 23f267581e970850a564c0f84ab16e9d6919702b5a2f39edb9ea47854665ee8d
- Complete six quarters: 137
- Partial quarterly (1–5): 2
- Awaiting next reported quarter: 0
- Semiannual only: 0
- Annual only: 0
- Private/no quarterly disclosure: 0
- Needs review: 61

## Companies with six or more actual quarterly records

- abb
- advanced-energy
- advantest
- aixtron
- alphabet
- amazon
- amd
- amkor
- amphenol
- analog-devices
- applied-materials
- applied-optoelectronics
- aptiv
- arista
- arm
- ase-technology
- asm-international
- asml
- asmpt
- at-and-s
- atlas-copco
- besi
- broadcom
- cadence
- camtek
- canon
- carrier
- chipbond
- ciena
- cisco
- cognex
- coherent
- corning
- credo
- dai-nippon-printing
- daikin
- dell-technologies
- denka
- denso
- digital-realty
- disco
- eaton
- emcor
- entegris
- equinix
- ericsson
- fanuc
- flex
- fujifilm
- fujikura
- furukawa-electric
- ge-vernova
- globalfoundries
- globalwafers
- hamamatsu-photonics
- hanmi-semiconductor
- hewlett-packard-enterprise
- hexagon
- horiba
- ibiden
- ichor
- inficon
- infineon
- intel
- ipg-photonics
- japan-aviation-electronics
- jcet
- johnson-controls
- kanto-denka-kogyo
- keyence
- kinsus
- kioxia
- kla
- kokusai-electric
- lam-research
- lasertec
- legrand
- linde
- lumentum
- marvell
- mediatek
- meta-platforms
- micron
- microsoft
- mitsubishi-chemical-group
- mitsubishi-electric
- mitsui-chemicals
- mobileye
- monolithic-power
- nan-ya-pcb
- nikon
- nitto-denko
- nlight
- nvent
- nvidia
- nxp
- onsemi
- onto-innovation
- qualcomm
- renesas
- resonac-holdings
- rohm
- samsung-electronics
- sandisk
- sanmina
- screen-holdings
- seagate
- shin-etsu-chemical
- shinko-electric
- siemens-energy
- sk-hynix
- smc
- smic
- stella-chemifa
- stmicroelectronics
- sumco
- sumitomo-bakelite
- sumitomo-electric
- super-micro-computer
- synopsys
- te-connectivity
- teradyne
- tesla
- texas-instruments
- tokyo-electron
- tokyo-ohka-kogyo
- tower-semiconductor
- toyo-gosei
- trane-technologies
- tsmc
- ttm-technologies
- ultra-clean
- umc
- unimicron
- vertiv
- western-digital
- yaskawa

## Per-company coverage

| companyId | cadence | actual / target | latest period | status | blocker | official source |
| --- | --- | ---: | --- | --- | --- | --- |
| aaon | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records/549300ZHF0E5VM7PUD37) |
| abb | quarterly | 6 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://www.abb.com/global/en/news/139696/q3-2026-results) |
| acm-research | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records/549300MCTENUWL2GJL61) |
| adeka | needs-review | 0 / 6 | — (—) | needs-review | 公式の2026年3月期有価証券報告書と前期比較列で連結年次2件を確認。単独四半期の原表・同年度累計差分の両端と改訂系列は未確定。年次を四半期へ配分せず、2026年の最新半期・四半期まで確認済みとは扱わない。 | [official](https://info.gbiz.go.jp/hojin/edinetDownload?docId=S100YBCU) |
| advanced-energy | quarterly | 6 / 6 | 2026 Q3 (2026-09-30) | complete-six-quarters | — | [official](https://ir.advancedenergy.com/media/document/dc4d55ca-c479-4834-a80e-73ab58172447/assets/AEIS_2026_Q3_Earnings_Press_Release.pdf?disposition=inline) |
| advantest | quarterly | 7 / 6 | FY2026 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://www.advantest.com/document/ja/investors/ir-library/result/J_FR_FY2026_2Q.pdf) |
| aehr-test | needs-review | 0 / 6 | — (—) | needs-review | 公式のFY2026年次連結損益原表とFY2025比較列を画像で確認し、営業損失を含む年次2件を収録。FY2027 Q1の公式HTMLは売上高・純利益を記載するが同期間の未調整営業利益原表が未取得。年次注記のFY2027開始日2026年6月27日と旧FY2026末2026年5月29日の間の移行期間、および決算期変更後四半期の接続資料も確認が必要。半期按分・純利益代用はしない。 | [official](https://www.aehr.com/download/34/) |
| air-liquide | needs-review | 0 / 6 | — (—) | needs-review | 2026-10-29公表のQ3プレスリリース・活動報告は四半期売上高を開示。確認した半期・年次利益資料から同じ単独四半期の未調整営業利益、または同一定義の9か月累計営業利益を構成できていない。半期利益の按分は行わない。 | [official](https://www.airliquide.com/sites/airliquide.com/files/2026-02/air-liquide-pr-fy-2025-with-record-performance-and-confident-in-its-transformation-dynamic-air-liquide-confirms-its-growth-outlook.pdf) |
| air-products | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records/7QEON6Y1RL5XR3R1W237) |
| aixtron | quarterly | 6 / 6 | 2026 Q3 (2026-09-30) | complete-six-quarters | — | [official](https://www.aixtron.com/investoren/publikationen/2026/englisch/Quarterly%20Group%20Statement%20Q3-2026.pdf) |
| ajinomoto-fine-techno | needs-review | 0 / 6 | — (—) | needs-review | 子会社自身の単体四半期売上高・営業利益原表は取得未了。既存の2026年3月期単体年次は保持する。会社自身のニュース・合併基本方針と親会社の決算経路を確認したが、親会社連結値・セグメント値は代用しない。取得失敗や一覧未掲載を非開示とは断定しない。 | [official](https://www.ajinomoto.com/cms_wp_ajnmt_global/wp-content/uploads/pdf/2026_08_06_01E.pdf) |
| alibaba | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records/5493001NTNQJDH60PM02) |
| alphabet | quarterly | 6 / 6 | 2026 Q3 (2026-09-30) | complete-six-quarters | — | [official](https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/GOOG-10-Q-Q3-2026.pdf) |
| amazon | quarterly | 6 / 6 | 2026 Q3 (2026-09-30) | complete-six-quarters | — | [official](https://s2.q4cdn.com/299287126/files/doc_earnings/2026/q3/earnings-result/AMZN-Q3-2026-Earnings-Release.pdf) |
| amd | quarterly | 7 / 6 | Q3 2026 (2026-09-26) | complete-six-quarters | — | [official](https://ir.amd.com/financial-information/sec-filings/content/0000002488-26-000191/amd-20260926.htm) |
| american-tower | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records/5493006ORUSIL88JOE18) |
| amkor | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://ir.amkor.com/news-releases/news-release-details/amkor-technology-reports-financial-results-third-quarter-2026) |
| amphenol | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://investors.amphenol.com/news-and-events/news-details/2026/Amphenol-Reports-Record-Third-Quarter-2026-Results-and-Announces-Dividend-Increase-and-New-Stock-Repurchase-Program/default.aspx) |
| analog-devices | quarterly | 6 / 6 | Q3 FY2026 (2026-08-01) | complete-six-quarters | — | [official](https://investor.analog.com/news-releases/news-release-details/analog-devices-reports-record-fiscal-third-quarter-2026) |
| applied-materials | quarterly | 7 / 6 | Q4 FY2026 (2026-10-25) | complete-six-quarters | — | [official](https://investor.appliedmaterials.com/news-releases/news-release-details/applied-materials-announces-fourth-quarter-and-fiscal-year-2026) |
| applied-optoelectronics | quarterly | 6 / 6 | 2026 Q3 (2026-09-30) | complete-six-quarters | — | [official](https://investors.ao-inc.com/2026-11-05-Applied-Optoelectronics-Reports-Third-Quarter-2026-Results) |
| aptiv | quarterly | 7 / 6 | Q1 2026 (2026-03-31) | complete-six-quarters | — | [official](https://www.sec.gov/Archives/edgar/data/1521332/000152133226000048/aptv-20260331.htm) |
| arista | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://investors.arista.com/Communications/Press-Releases-and-Events/Press-Release-Detail/2026/Arista-Networks-Inc--Reports-Third-Quarter-2026-Financial-Results/default.aspx) |
| arm | quarterly | 7 / 6 | FY2027 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://investors.arm.com/static-files/0b5baa2e-fc47-4d05-b724-e49de7bd4356) |
| ase-technology | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://www.sec.gov/Archives/edgar/data/1122411/000095010326016324/dp255760_6k.htm) |
| asm-international | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://www.asm.com/media/bebbzlnv/20261027-asm-reports-third-quarter-2026-results.pdf) |
| asml | quarterly | 7 / 6 | Q3 2026 (2026-09-27) | complete-six-quarters | — | [official](https://www.investor.asml.com/static-files/d310262b-d037-485d-83b5-92c93cc462f0) |
| asmpt | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://www.asmpt.com/site/assets/files/85973/q3_2026_en_announcement.pdf) |
| asustek | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://openapi.twse.com.tw/v1/opendata/t187ap03_L) |
| at-and-s | quarterly | 6 / 6 | FY2026/27 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://ats.net/en/download/half-year-financial-report-2026-27/?wpdmdl=67668&refresh=6b0df58e03d001796076942) |
| atlas-copco | quarterly | 7 / 6 | 2026 Q3 (2026-09-30) | complete-six-quarters | — | [official](https://www.atlascopcogroup.com/content/dam/atlas-copco/group/documents/investors/financial-publications/english/20261022-en-q3-2026-dd.pdf) |
| bel-fuse | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records/2549009L4XYDBRRY6X39) |
| belden | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records/68BKYO1JC791TTJHUE82) |
| besi | quarterly | 8 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://www.besi.com/fileadmin/user_upload/PR_Q3-2026.pdf) |
| bosch | needs-review | 0 / 6 | — (—) | needs-review | Robert Bosch GmbHの確認済み2026年半期開示は6か月値で、EBIT from operationsは既存年次の未調整営業利益と別定義。単独3か月の連結売上高・未調整営業利益、または同一系列の累計両端は原表未確認。インド上場Bosch Limitedは別発行体として除外する。 | [official](https://assets.bosch.com/media/global/bosch_group/our_figures/pdf/bosch-annual-report-2025.pdf) |
| broadcom | quarterly | 6 / 6 | Q3 FY2026 (2026-08-02) | complete-six-quarters | — | [official](https://investors.broadcom.com/node/64671/pdf) |
| cadence | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://newsroom.cadence.com/press-releases/press-release-details/2026/Cadence-Reports-Third-Quarter-2026-Financial-Results/default.aspx) |
| camtek | quarterly | 7 / 6 | 2026 Q3 (2026-09-30) | complete-six-quarters | — | [official](https://cdn.camtek.com/wp-content/uploads/Q32026.pdf) |
| canon | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://global.canon/en/ir/results/2026/rslt2026q3-s.pdf) |
| carrier | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://ir.carrier.com/news/news-details/2026/Carrier-Reports-Third-Quarter-2026-Results/default.aspx) |
| celestica | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records?filter%5Bentity.legalName%5D=Celestica+Inc.&page%5Bsize%5D=10) |
| chipbond | quarterly | 7 / 6 | 2026 Q3 (2026-09-30) | complete-six-quarters | — | [official](https://www.chipbond.com.tw/upload/media/investor/%E8%B2%A1%E5%8B%99%E8%B3%87%E8%A8%8A/115%E5%B9%B4%E8%B2%A1%E5%A0%B1/115%E5%B9%B4%E8%B2%A1%E5%A0%B1_EN/%E9%A0%8E%E9%82%A6%E7%A7%91%E6%8A%80%E5%90%88%E4%BD%B5%E8%8B%B1%E6%96%87.2026%E5%90%88%E4%BD%B5%E7%AC%AC%E4%B8%89%E5%AD%A3.FS.AllReport(%E5%90%AB%E9%99%84%E8%A8%BB%E9%99%84%E8%A1%A8).ENG.IFRS.pdf) |
| chipmos | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://openapi.twse.com.tw/v1/opendata/t187ap03_L) |
| ciena | quarterly | 6 / 6 | Q3 FY2026 (2026-08-01) | complete-six-quarters | — | [official](https://investor.ciena.com/news/news-details/2026/Ciena-Reports-Fiscal-Third-Quarter-2026-Financial-Results/default.aspx) |
| cisco | quarterly | 7 / 6 | Q1 FY2027 (2026-10-24) | complete-six-quarters | — | [official](https://investor.cisco.com/news/news-details/2026/CISCO-REPORTS-FIRST-QUARTER-EARNINGS/default.aspx) |
| cognex | quarterly | 7 / 6 | 2026 Q3 (2026-10-04) | complete-six-quarters | — | [official](https://s2.q4cdn.com/773500753/files/doc_earnings/2026/q3/earnings-result/cognex-press-release-q3-26.pdf) |
| coherent | quarterly | 7 / 6 | Q1 FY2027 (2026-09-30) | complete-six-quarters | — | [official](https://ir.coherent.com/news-releases/news-release-details/coherent-corp-reports-first-quarter-fiscal-2027-results) |
| cohu | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records?filter%5Bentity.legalName%5D=Cohu%2C+Inc.&page%5Bsize%5D=10) |
| comet | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records/506700PGOL747J76WC96) |
| comfort-systems-usa | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records/5299009DT1ZA5HTU6R38) |
| compal | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://openapi.twse.com.tw/v1/opendata/t187ap03_L) |
| corning | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://www.sec.gov/Archives/edgar/data/24741/000002474126000273/glw-20261027xex99xq32026.htm) |
| credo | quarterly | 7 / 6 | Q1 FY2027 (2026-08-01) | complete-six-quarters | — | [official](https://investors.credosemi.com/news-events/news/news-details/2026/Credo-Technology-Group-Holding-Ltd-Reports-First-Quarter-of-Fiscal-Year-2027-Financial-Results/default.aspx) |
| dai-nippon-printing | quarterly | 6 / 6 | FY2026 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://www.global.dnp/content/dam/dnp-global/pdf/en/ir/library/result/dnp_e_26Q2fin.pdf) |
| daikin | quarterly | 6 / 6 | FY2026 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://www.daikin.com/-/media/Project/Daikin/daikin_com/investor/data/kessan/2027/2Q_brief_report_en_full-pdf.pdf?rev=-1&hash=0C29537BF242CF57CB182372CCFF4436) |
| dell-technologies | quarterly | 6 / 6 | FY2027 Q3 (2026-10-30) | complete-six-quarters | — | [official](https://investors.delltechnologies.com/news-events/press-releases/detail/1665/dell-technologies-delivers-third-quarter-fiscal-2027-financial-results) |
| delta-electronics | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://openapi.twse.com.tw/v1/opendata/t187ap03_L) |
| denka | quarterly | 6 / 6 | FY2026 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://www.denka.co.jp/eng/pdf/ir/library/20261109_denka_ir_fs_en.pdf) |
| denso | quarterly | 7 / 6 | FY2027 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://www.denso.com/global/en/newsroom/news/2026/20261029-g01/) |
| digital-realty | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://investor.digitalrealty.com/news-releases/news-release-details/digital-realty-reports-third-quarter-2026-results) |
| disco | quarterly | 7 / 6 | FY2026 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://www.disco.co.jp/jp/ir/library/doc/fr/fr20261022.pdf) |
| eaton | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://www.eaton.com/content/dam/eaton/company/investor-relations/quarterly-earnings/filings/2026/q3/q3-2026-earnings-complete.pdf) |
| emcor | quarterly | 7 / 6 | 2026 Q3 (2026-09-30) | complete-six-quarters | — | [official](https://emcorgroup.com/application/files/4217/9321/1316/Final_Press_Release_-_09.30.26.pdf) |
| emerson | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://ir.emerson.com/sec-filings/all-sec-filings/content/0000032604-26-000054/emr-20260930.htm) |
| entegris | quarterly | 7 / 6 | Q3 2026 (2026-09-26) | complete-six-quarters | — | [official](https://investor.entegris.com/news/news-details/2026/Entegris-Reports-Results-for-Third-Quarter-of-2026/default.aspx) |
| equinix | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://investor.equinix.com/sec-filings/all-sec-filings/content/0001101239-26-000178/a991eqix-q326xpr.htm) |
| ericsson | quarterly | 7 / 6 | 2026 Q3 (2026-09-30) | complete-six-quarters | — | [official](https://www.ericsson.com/4a91e2/assets/local/investors/documents/financial-reports-and-filings/interim-reports-archive/2026/9month26-en.pdf) |
| fabrinet | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records/5493004TETZ6IYF7CV44) |
| fanuc | quarterly | 7 / 6 | FY2026 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://www.fanuc.co.jp/en/ir/announce/pdf/2026/financialresult202609_e.pdf) |
| ferrotec | needs-review | 0 / 6 | — (—) | needs-review | 公式の2026年3月期有価証券報告書と前期比較列で連結年次2件を確認。単独四半期の原表・同年度累計差分の両端と改訂系列は未確定。年次を四半期へ配分せず、2026年の最新半期・四半期まで確認済みとは扱わない。将来の決算期変更と過去12か月の年次は区別する。 | [official](https://info.gbiz.go.jp/hojin/edinetDownload?docId=S100YJVG) |
| flex | quarterly | 6 / 6 | FY2027 Q2 (2026-09-25) | complete-six-quarters | — | [official](https://s202.q4cdn.com/732614612/files/content_files/3ee3bcfb-53b1-4005-9498-11ff9e54d92b.pdf) |
| formfactor | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records?filter%5Bentity.legalName%5D=FormFactor%2C+Inc.&page%5Bsize%5D=10) |
| fujifilm | quarterly | 6 / 6 | FY2026 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://ir.fujifilm.com/en/investors/ir-news/auto_20261104564498/pdfFile.pdf) |
| fujikura | quarterly | 7 / 6 | FY2026 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://ssl4.eir-parts.net/doc/5803/tdnet/2909047/00.pdf) |
| furukawa-electric | quarterly | 7 / 6 | FY2026 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://www.furukawaelectric.com/ir/library/finalreport/pdf/2027/20261109.pdf) |
| ge-vernova | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://www.sec.gov/Archives/edgar/data/1996810/000199681026000163/gev-20260930.htm) |
| gigabyte | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://openapi.twse.com.tw/v1/opendata/t187ap03_L) |
| globalfoundries | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://gf.gcs-web.com/news-releases/news-release-details/globalfoundries-reports-third-quarter-2026-financial-results) |
| globalwafers | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://www.sas-globalwafers.com/wp-content/uploads/2026/11/GWC_company-profile_20261103-CH.pdf) |
| hamamatsu-photonics | quarterly | 6 / 6 | FY2026 Q4 (2026-09-30) | complete-six-quarters | — | [official](https://www.hamamatsu.com/content/dam/hamamatsu-photonics/sites/documents/01_HQ/ir/financial-information/quarterly-financial-reports/h_ir_fr2026-year.pdf) |
| hanmi-semiconductor | quarterly | 6 / 6 | Q2 2026 (2026-06-30) | complete-six-quarters | — | [official](https://dart.fss.or.kr/report/viewer.do?rcpNo=20260814003665&dcmNo=11538002&eleId=21&offset=244111&length=37196&dtd=dart4.xsd) |
| hewlett-packard-enterprise | quarterly | 6 / 6 | FY2026 Q4 (2026-10-31) | complete-six-quarters | — | [official](https://investors.hpe.com/~/media/Files/H/HP-Enterprise-IR/documents/q4-2026/q4-2026-earnings-press-release.pdf) |
| hexagon | quarterly | 8 / 6 | Q4 2025 (2025-12-31) | complete-six-quarters | — | [official](https://mb.cision.com/Main/387/4300053/3907199.pdf) |
| hirose-electric | needs-review | 0 / 6 | — (—) | needs-review | 公式の2026年3月期有価証券報告書と前期比較列で連結年次2件を確認。単独四半期の原表・同年度累計差分の両端と改訂系列は未確定。年次を四半期へ配分せず、2026年の最新半期・四半期まで確認済みとは扱わない。 | [official](https://info.gbiz.go.jp/hojin/edinetDownload?docId=S100YJDW) |
| hitachi | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://www.hitachi.com/content/dam/hitachi/global/en/press/files/2026/10/261028/2026_2Q.pdf) |
| hon-hai | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://openapi.twse.com.tw/v1/opendata/t187ap03_L) |
| honeywell | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records/ISRPG12PN4EIEOEMW547) |
| horiba | quarterly | 7 / 6 | 2026 Q3 (2026-09-30) | complete-six-quarters | — | [official](https://static.horiba.com/fileadmin/Horiba/Company/Investor_Relations/IR_Library/Financial_Statements/2022-/20261113_FS_en_02_7Vl.pdf) |
| hoya | quarterly | 4 / 6 | FY2026 Q2 (2026-09-30) | partial-quarterly | 一次資料で検証済みの単独四半期は6件未満。未収録期を予想・均等割り・為替換算で補完しない。 | [official](https://ssl4.eir-parts.net/doc/7741/tdnet/2901247/00.pdf) |
| hp-inc | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records?filter%5Bentity.legalName%5D=HP+Inc.&page%5Bsize%5D=10) |
| hubbell | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records?filter%5Bentity.legalName%5D=Hubbell+Incorporated&page%5Bsize%5D=10) |
| ibiden | quarterly | 7 / 6 | FY2026 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://www.ibiden.com/ir/items/tannshinn2026Q2.pdf) |
| ibm | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records?filter%5Bentity.legalName%5D=International+Business+Machines+Corporation&page%5Bsize%5D=10) |
| ichor | quarterly | 7 / 6 | 2026 Q3 (2026-09-25) | complete-six-quarters | — | [official](https://ir.ichorsystems.com/media/document/bbdc5493-1eca-4767-837e-22536fa77615/assets/a41cb40e-0eca-4dc2-bf44-0518d9ab0538.pdf?disposition=inline) |
| inficon | quarterly | 7 / 6 | 2026 Q3 (2026-09-30) | complete-six-quarters | — | [official](https://ir.inficon.com/media/document/ca0d67c9-dab4-4eab-8c05-b0e2c3c54305/assets/IFCN_Q3_Presentation.pdf) |
| infineon | quarterly | 7 / 6 | FY2026 Q4 (2026-09-30) | complete-six-quarters | — | [official](https://www.infineon.com/assets/row/public/documents/corporate/press/2026/infpr202611-025e.pdf) |
| intel | quarterly | 7 / 6 | Q3 2026 (2026-09-26) | complete-six-quarters | — | [official](https://www.intc.com/news-events/press-releases/detail/1786/intel-reports-third-quarter-2026-financial-results) |
| inventec | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://openapi.twse.com.tw/v1/opendata/t187ap03_L) |
| ipg-photonics | quarterly | 6 / 6 | 2026 Q3 (2026-09-30) | complete-six-quarters | — | [official](https://investor.ipgphotonics.com/news/news-details/2026/IPG-Photonics-Announces-Third-Quarter-2026-Financial-Results/default.aspx) |
| iron-mountain | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records/SQL3F6CKNNBM3SQGHX24) |
| jabil | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records?filter%5Bentity.legalName%5D=Jabil+Inc.&page%5Bsize%5D=10) |
| japan-aviation-electronics | quarterly | 6 / 6 | FY2027 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://contents.xj-storage.jp/xcontents/AS06160/a66e3791/ba33/4b63/b6c4/d230d83654fd/140120261027557028.pdf) |
| jcet | quarterly | 9 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://static.cninfo.com.cn/finalpage/2026-10-23/1225617213.PDF) |
| johnson-controls | quarterly | 7 / 6 | FY2026 Q4 (2026-09-30) | complete-six-quarters | — | [official](https://www.sec.gov/Archives/edgar/data/833444/000083344426000101/q4exh991xq4fy26earningsrel.htm) |
| kanto-denka-kogyo | quarterly | 6 / 6 | FY2027 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://contents.xj-storage.jp/xcontents/AS01440/db06e5f8/021d/400a/9cb8/afad7237e2c7/140120261110570989.pdf) |
| keyence | quarterly | 7 / 6 | FY2026 Q2 (2026-09-20) | complete-six-quarters | — | [official](https://www.keyence.co.jp/investor/financial-info/) |
| kinsus | quarterly | 6 / 6 | Q2 2026 (2026-06-30) | complete-six-quarters | — | [official](https://www.kinsus.com.tw/upload/media/ir/financial-information/financial-report/115/115Q2(E).pdf) |
| kioxia | quarterly | 6 / 6 | FY2027 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://ssl4.eir-parts.net/doc/285A/tdnet/2902676/00.pdf) |
| kla | quarterly | 7 / 6 | Q1 FY2027 (2026-09-30) | complete-six-quarters | — | [official](https://ir.kla.com/sec-filings/all-sec-filings/content/0000319201-26-000032/exhibit991earningsrelease0.htm) |
| kokusai-electric | quarterly | 7 / 6 | FY2027 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://ssl4.eir-parts.net/doc/6525/tdnet/2907746/00.pdf) |
| kyec | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://openapi.twse.com.tw/v1/opendata/t187ap03_L) |
| lam-research | quarterly | 7 / 6 | September 2026 quarter (2026-09-27) | complete-six-quarters | — | [official](https://investor.lamresearch.com/content/dam/investor/image/LRCX_Exhibit_99.1_Q1_2027.pdf) |
| lasertec | quarterly | 7 / 6 | FY2027 Q1 (2026-09-30) | complete-six-quarters | — | [official](https://ssl4.eir-parts.net/doc/6920/tdnet/2902310/00.pdf) |
| legrand | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://www.legrand.com/sites/default/files/Documents_PDF_Legrand/Finance/2026/9m/Legrand_Consolidated_Financial_Statements_Q32026_EN_1793791546.pdf) |
| lenovo | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records/254900VUZRGD5U73RE46) |
| linde | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://assets.linde.com/-/media/global/corporate/corporate/documents/press-releases/2026/linde-3q26-earnings-release-tables.pdf) |
| lite-on | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://openapi.twse.com.tw/v1/opendata/t187ap03_L) |
| lumentum | quarterly | 7 / 6 | Q1 FY2027 (2026-09-26) | complete-six-quarters | — | [official](https://www.investor.lumentum.com/financial-news-releases/news-details/2026/Lumentum-Announces-First-Quarter-of-Fiscal-Year-2027-Financial-Results/default.aspx) |
| marvell | quarterly | 6 / 6 | Q2 FY2027 (2026-08-01) | complete-six-quarters | — | [official](https://www.sec.gov/Archives/edgar/data/1835632/000183563226000025/mrvl-20260801.htm) |
| mediatek | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://www.mediatek.com/hubfs/MediaTek-Assets/Pdfs/Financial%20Reports/2026/Q3%20Consolidated%20Report.pdf) |
| meta-platforms | quarterly | 7 / 6 | 2026 Q3 (2026-09-30) | complete-six-quarters | — | [official](https://s21.q4cdn.com/399680738/files/content_files/Meta-09-30-2026-Exhibit-99-1_FINAL.pdf) |
| micron | quarterly | 7 / 6 | Q4 FY2026 (2026-09-03) | complete-six-quarters | — | [official](https://investors.micron.com/news/press-release/2026/Micron-Technology-Inc--Reports-Record-Fiscal-Fourth-Quarter-and-Full-Year-2026-Results/default.aspx) |
| microsoft | quarterly | 6 / 6 | FY2027 Q1 (2026-09-30) | complete-six-quarters | — | [official](https://www.microsoft.com/en-us/Investor/earnings/FY-2027-Q1/press-release-webcast) |
| mitsubishi-chemical-group | quarterly | 6 / 6 | FY2026 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://www.mcgc.com/english/ir/pdf/02778/03022.pdf) |
| mitsubishi-electric | quarterly | 7 / 6 | FY2027 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://www.mitsubishielectric.co.jp/ja/pr/2026/pdf/1030_co1-1.pdf) |
| mitsui-chemicals | quarterly | 6 / 6 | FY2026 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://jp.mitsuichemicals.com/content/dam/mitsuichemicals/sites/mci/documents/release/2026/kessan_261111e.pdf) |
| mks-instruments | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records/549300KEQATBHAGVF505) |
| mobileye | quarterly | 7 / 6 | Q3 2026 (2026-09-26) | complete-six-quarters | — | [official](https://ir.mobileye.com/news-releases/news-release-details/mobileye-releases-third-quarter-2026-results-updates-guidance) |
| modine | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records/Z35SZFYJR8GZZRSIUU09) |
| monolithic-power | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://media.monolithicpower.com/investor-relations/filings/MPWR_Q3_26_10-Q.pdf) |
| nan-ya-pcb | quarterly | 8 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://www.nanyapcb.com.tw/nypcb/images/InvestorRelations/FinancialReport/115Q3.pdf) |
| nidec | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://www.nidec.com/files/user/www-nidec-com/ir/library/earnings/2026/FY25Q4_3_en.pdf) |
| nikon | quarterly | 7 / 6 | FY2027 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://www.jp.nikon.com/content/dam/web-assets/nikoncom/company/local/jp/ja/ir/ir_library/result/pdf/2027/27_2qf_c_j.pdf) |
| nitto-denko | quarterly | 6 / 6 | FY2026 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://pdf.irpocket.com/C6988/xoA3/f6yw/HxgL/axdO.pdf) |
| nlight | quarterly | 7 / 6 | 2026 Q3 (2026-09-30) | complete-six-quarters | — | [official](https://s23.q4cdn.com/868502988/files/content_files/Q3-26-Earnings-Release-FINAL.pdf) |
| nokia | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records/549300A0JPRWG1KI7U06) |
| nova | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://www.sec.gov/Archives/edgar/data/1109345/000117891326005034/zk2636340.htm) |
| novanta | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://investors.novanta.com/news/news-details/2026/Novanta-Announces-Financial-Results-for-the-Third-Quarter-2026/default.aspx) |
| nvent | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://www.sec.gov/Archives/edgar/data/1720635/000162828026068391/q32026nvtpressrelease.htm) |
| nvidia | quarterly | 7 / 6 | Q3 FY2027 (2026-10-25) | complete-six-quarters | — | [official](https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-Announces-Financial-Results-for-Third-Quarter-Fiscal-2027/default.aspx) |
| nxp | quarterly | 7 / 6 | Q3 2026 (2026-09-27) | complete-six-quarters | — | [official](https://investors.nxp.com/news-releases/news-release-details/nxp-semiconductors-reports-third-quarter-2026-results) |
| omron | quarterly | 2 / 6 | FY2025 Q2 (2025-09-30) | partial-quarterly | DMBを非継続事業へ再分類したUS GAAP系列をFY2025 Q1・Q2の2四半期まで部分収録。FY2025 Q2は2026-11-10公表の移行調整表のUS GAAP半期比較値から同系列Q1を差し引いた。FY2025 Q3以降の接続可能な四半期、およびFY2026のIFRS系列との明示的な系列管理・再表示は未解決。公式移行調整資料は存在し、単位表示は保留理由ではない。 | [official](https://www.omron.com/global/en/assets/file/ir/irlib/20261110_financial_results.pdf) |
| onsemi | quarterly | 7 / 6 | Q3 2026 (2026-10-02) | complete-six-quarters | — | [official](https://investor.onsemi.com/news-releases/news-release-details/onsemi-reports-third-quarter-2026-results) |
| onto-innovation | quarterly | 7 / 6 | FY2026 Q3 (2026-09-30) | complete-six-quarters | — | [official](https://s24.q4cdn.com/480160064/files/doc_news/Onto-Innovation-Reports-2026-Third-Quarter-Results-2026.pdf) |
| oracle | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records?filter%5Bentity.legalName%5D=Oracle+Corporation&page%5Bsize%5D=10) |
| pegatron | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://openapi.twse.com.tw/v1/opendata/t187ap03_L) |
| powell-industries | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records/549300V08RO7MX2UBN26) |
| powertech-technology | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://openapi.twse.com.tw/v1/opendata/t187ap03_L) |
| qualcomm | quarterly | 7 / 6 | Q4 FY2026 (2026-09-27) | complete-six-quarters | — | [official](https://investor.qualcomm.com/files/content_files/FY2026-4th-Quarter-Earnings-Release.pdf) |
| quanta-computer | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://openapi.twse.com.tw/v1/opendata/t187ap03_L) |
| renesas | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://www.renesas.com/en/about/newsroom/renesas-reports-financial-results-third-quarter-ended-september-30-2026) |
| resonac-holdings | quarterly | 6 / 6 | Q2 2026 (2026-06-30) | complete-six-quarters | — | [official](https://www2.jpx.co.jp/disc/40040/140120260806511574.pdf) |
| rockwell-automation | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records/VH3R4HHBHH12O0EXZJ88) |
| rohm | quarterly | 7 / 6 | FY2027 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://fscdn.rohm.com/jp/financial/financial-report/2609_financialresults_jp.pdf) |
| samsung-electronics | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://news.samsung.com/global/samsung-electronics-announces-third-quarter-2026-results) |
| sandisk | quarterly | 7 / 6 | Q1 FY2027 (2026-10-02) | complete-six-quarters | — | [official](https://investor.sandisk.com/news-releases/news-release-details/sandisk-reports-fiscal-first-quarter-2027-financial-results) |
| sanmina | quarterly | 6 / 6 | FY2026 Q4 (2026-10-03) | complete-six-quarters | — | [official](https://s201.q4cdn.com/209924174/files/doc_financials/2026/q4/FINAL-Sanmina-Q4-and-FY26-Earnings-Release-11_9_26.pdf) |
| sanyo-denki | needs-review | 0 / 6 | — (—) | needs-review | 公式の2026年3月期有価証券報告書と前期比較列で連結年次2件を確認。単独四半期の原表・同年度累計差分の両端と改訂系列は未確定。年次を四半期へ配分せず、2026年の最新半期・四半期まで確認済みとは扱わない。 | [official](https://info.gbiz.go.jp/hojin/edinetDownload?docId=S100YCEQ) |
| schneider-electric | needs-review | 0 / 6 | — (—) | needs-review | 2026-10-16公表のQ3は売上発表で、公式一覧の四半期AccountsはNA。確認済みH1 accounts p.2の売上高21,226・未調整Operating income 3,613百万EURは6か月値。ローカルPDF取得のHTTP403とWeb原表確認は区別する。対応する単独四半期利益または同系列9か月・半期両端が不足し、Adjusted EBITAや半期按分で代用しない。 | [official](https://www.se.com/ww/en/assets/564/document/528238/accounts-fy-results-2025.pdf?p_File_Name=2025+Full+Year+Financial+Results+Accounts&p_enDocType=EDMS) |
| screen-holdings | quarterly | 7 / 6 | FY2027 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://www.screen.co.jp/download_file/9057b288-fa8f-4f6a-a0b2-5b556748a5a5/317) |
| seagate | quarterly | 8 / 6 | Q1 FY2027 (2026-10-02) | complete-six-quarters | — | [official](https://investors.seagate.com/news/news-details/2026/Seagate-Technology-Reports-Fiscal-First-Quarter-2027-Financial-Results/) |
| shin-etsu-chemical | quarterly | 7 / 6 | FY2026 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://www.shinetsu.co.jp/wp-content/uploads/2026/07/20261027_con_J.pdf) |
| shinko-electric | quarterly | 6 / 6 | FY2024 Q4 (2025-03-31) | complete-six-quarters | — | [official](https://www.shinko.co.jp/ir/docs/bn2025.pdf) |
| siemens | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records/W38RGI023J3WT1HWRP32) |
| siemens-energy | quarterly | 7 / 6 | FY2026 Q4 (2026-09-30) | complete-six-quarters | — | [official](https://assets.siemens-energy.com/dam/23e549e5-fb37-4db4-99d3-b4ff00539ccb/ER_Q4_26_EN_final-pdf_Original%20file.pdf) |
| sk-hynix | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://news.skhynix.com/en/q3-2026-business-results/) |
| smc | quarterly | 7 / 6 | FY2026 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://contents.xj-storage.jp/xcontents/AS00674b/1f2aeae3/ba5a/4b9b/8fd2/aa890abf4f51/140120261112575619.pdf) |
| smic | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://www1.hkexnews.hk/listedco/listconews/sehk/2026/1112/2026111200682.pdf) |
| stella-chemifa | quarterly | 6 / 6 | FY2027 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://www.stella-chemifa.co.jp/ir/earning/files/kt_20261112.pdf) |
| stmicroelectronics | quarterly | 7 / 6 | Q3 2026 (2026-09-26) | complete-six-quarters | — | [official](https://investors.st.com/static-files/45ff593c-4cd8-4804-8a32-47e7a308fe3b) |
| sumco | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://ssl4.eir-parts.net/doc/3436/tdnet/2914354/00.pdf) |
| sumitomo-bakelite | quarterly | 6 / 6 | FY2026 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://www.sumibe.co.jp/ir/library/result/files/2026/1104_01.pdf) |
| sumitomo-chemical | needs-review | 0 / 6 | — (—) | needs-review | 公式の2026年3月期有価証券報告書と前期比較列で連結年次2件を確認。単独四半期の原表・同年度累計差分の両端と改訂系列は未確定。年次を四半期へ配分せず、2026年の最新半期・四半期まで確認済みとは扱わない。 | [official](https://info.gbiz.go.jp/hojin/edinetDownload?docId=S100YAUO) |
| sumitomo-electric | quarterly | 7 / 6 | FY2026 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://sumitomoelectric.com/jp/sites/japan/files/2026-10/download_documents/2026_2m.pdf) |
| super-micro-computer | quarterly | 6 / 6 | FY2027 Q1 (2026-09-30) | complete-six-quarters | — | [official](https://s204.q4cdn.com/707617056/files/content_files/FQ127-Exhibit-99-1.pdf) |
| synopsys | quarterly | 6 / 6 | Q3 FY2026 (2026-07-31) | complete-six-quarters | — | [official](https://investor.synopsys.com/news/news-details/2026/Synopsys-Posts-Financial-Results-for-Third-Quarter-Fiscal-Year-2026/) |
| te-connectivity | quarterly | 7 / 6 | Q4 FY2026 (2026-09-25) | complete-six-quarters | — | [official](https://investors.te.com/news-releases/press-release-details/2026/TE-Connectivity-delivers-12-sales-increase-and-over-20-EPS-growth-in-fiscal-fourth-quarter/) |
| tencent | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records/254900N4SLUMW4XUYY11) |
| teradyne | quarterly | 7 / 6 | 2026 Q3 (2026-09-27) | complete-six-quarters | — | [official](https://investors.teradyne.com/news-events/press-releases/detail/455/teradyne-reports-third-quarter-2026-results) |
| tesla | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://www.sec.gov/Archives/edgar/data/1318605/000162828026066775/tsla-20260930.htm) |
| texas-instruments | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://investor.ti.com/news-releases/news-release-details/ti-reports-third-quarter-2026-financial-results-and-shareholder) |
| tokyo-electron | quarterly | 7 / 6 | FY2027 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://www.tel.com/ir/irta3a00000006g5-att/fy27q2tanshin-e.pdf) |
| tokyo-ohka-kogyo | quarterly | 6 / 6 | 2026 Q3 (2026-09-30) | complete-six-quarters | — | [official](https://www.tok.co.jp/application/files/5317/9428/3438/q3_2612.pdf) |
| toppan | needs-review | 0 / 6 | — (—) | needs-review | 公式の2026年3月期有価証券報告書と前期比較列で連結年次2件を確認。単独四半期の原表・同年度累計差分の両端と改訂系列は未確定。年次を四半期へ配分せず、2026年の最新半期・四半期まで確認済みとは扱わない。前期は為替換算方針変更後の遡及修正値。テクセンドフォトマスクの連結除外・持分法移行も接続時に確認する。 | [official](https://info.gbiz.go.jp/hojin/edinetDownload?docId=S100YIAY) |
| tower-semiconductor | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://ir.towersemi.com/news-releases/news-release-details/tower-semiconductor-reports-third-quarter-record-results) |
| toyo-gosei | quarterly | 6 / 6 | FY2026 Q2 (2026-09-30) | complete-six-quarters | — | [official](https://www.toyogosei.co.jp/news/20261106_FY2026Q2financial_results.pdf) |
| trane-technologies | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://investors.tranetechnologies.com/news-and-events/news-releases/news-release-details/2026/Trane-Technologies-Reports-Strong-Third-Quarter-Results-Raises-Full-Year-Revenue-Guidance-Reaffirms-Full-Year-EPS-Guidance/default.aspx) |
| tsmc | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://investor.tsmc.com/english/encrypt/files/encrypt_file/qr/phase4_reports/2026-10/f53a64fd40fc0b453f94e077e5aba8cad506f27b/3Q26%20ManagementReport.pdf) |
| ttm-technologies | quarterly | 6 / 6 | 2026 Q3 (2026-09-28) | complete-six-quarters | — | [official](https://d1io3yog0oux5.cloudfront.net/_378a685c3a05ede7c90d54c816ef615e/ttm/news/2026-10-22_TTM_Technologies_Inc_Reports_Third_Quarter_2026_420.pdf) |
| ultra-clean | quarterly | 6 / 6 | 2026 Q3 (2026-09-25) | complete-six-quarters | — | [official](https://www.uct.com/investors/news/news-details/2026/Ultra-Clean-Reports-Third-Quarter-2026-Financial-Results/default.aspx) |
| umc | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://www.umc.com/upload/media/08_Investors/Financials/Quarterly_Results/Quarterly_2020-2029_English_pdf/2026/Q3_2026/UMC26Q3_financial_statements-E.pdf) |
| unimicron | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://doc.twse.com.tw/server-java/t57sb01?step=9&kind=A&co_id=3037&filename=202603_3037_AI1.pdf) |
| ushio | needs-review | 0 / 6 | — (—) | needs-review | 公式の2026年3月期有価証券報告書と前期比較列で連結年次2件を確認。単独四半期の原表・同年度累計差分の両端と改訂系列は未確定。年次を四半期へ配分せず、2026年の最新半期・四半期まで確認済みとは扱わない。 | [official](https://info.gbiz.go.jp/hojin/edinetDownload?docId=S100YKRT) |
| vat-group | needs-review | 0 / 6 | — (—) | needs-review | 公式の2026年Q3 trading updateで四半期売上・受注、半期連結損益表で6か月の未調整EBIT、年次2件を確認。単独3か月の未調整営業利益、または同一系列の累計差分を成立させる期首側利益が不足。半期を均等分割せず、年次のみ収録のneeds-reviewを維持する。 | [official](https://www.vatgroup.com/files/live/sites/vat/files/Investor%20relations/annual-report/2025/vat-annual-report-2025.pdf) |
| veeco | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records/5493004201F72ADDZW04) |
| vertiv | quarterly | 7 / 6 | Q3 2026 (2026-09-30) | complete-six-quarters | — | [official](https://investors.vertiv.com/news/news-details/2026/Vertiv-Reports-Strong-Third-Quarter-2026-with-Net-Sales-Growth-of-61-Organic-Orders-Growth-over-100-and-Diluted-EPS-Growth-of-91-Adjusted-Diluted-EPS-Growth-of-78-Raises-Full-Year-2026-Guidance-Across-All-Key-Metrics/default.aspx) |
| wesco | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://api.gleif.org/api/v1/lei-records/529900TXOGREY3WNJ434) |
| western-digital | quarterly | 7 / 6 | Q1 FY2027 (2026-10-02) | complete-six-quarters | — | [official](https://investor.wdc.com/news-releases/news-release-details/wd-reports-fiscal-first-quarter-2027-financial-results) |
| wiwynn | needs-review | 0 / 6 | — (—) | needs-review | 公式の発行体JSONで法人を確認。損益JSONは保存済みだが、累計・連結区分、単位と原表の対応、単独四半期の両端を未確定のため財務値は未収録。確認日は法人・coverage判定の日であり、財務数値の検証日ではない。未取得を非開示とは扱わない。 | [official](https://openapi.twse.com.tw/v1/opendata/t187ap03_L) |
| yaskawa | quarterly | 6 / 6 | FY2027 Q2 (2026-08-31) | complete-six-quarters | — | [official](https://www.fse.or.jp/files/lis_tkj/26100965061.pdf) |
