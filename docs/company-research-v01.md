# 追加100社の企業リサーチ

2026年12月3日調査。旧100社を加えた全200社のうち、今回調べたのは追加100社。財務が未登録の9社も対象に含む。

## 初期ページとの比較

ASMLの初期ページでは、露光装置がウェハに回路を転写する機能から、先端ロジック・メモリの微細化との関係をたどれる。TSMCでは設計企業が外部に委ねる製造と先端パッケージング、NVIDIAでは計算・ネットワーク・ソフトウェアの統合を、根拠とAtlasの解釈に結び付けている。

追加側には概要、製品とAIとの接点があったが、競争上の特徴・個別リスク・比較対象が空だった。今回は100社それぞれについて事業と収益の仕組み、市場・拠点・事業展開、競争上の特徴と限界、製品市場の比較、事業リスクを記述した。以下の表は各社の本文・根拠をレビューするための入口になる。

## 読み合わせの例

- AAONの販売網を調べると、特注空調の設計・製造、代理組織を通じた施工業者への販売、納入後の部品販売が異なる事業機会だと分かる。Modineとの比較はデータセンターの熱処理に絞り、屋上空調と熱交換器では供給する設備の範囲が違うと記した。
- Aehr Test Systemsではウェハ全体に負荷を掛ける装置とデバイス専用接触具を区別した。FormFactorとの接点はウェハ上での電気的接触にあり、長時間の負荷試験とプローブカードの用途には違いがある。
- CometではマレーシアのペナンでRF整合器を製造・整備する根拠を掲載した。同じ企業のX線検査を、プラズマ工程と一括して扱わない。
- EMCORでは米国での電気・機械工事と竣工後の保守を扱う。材料費や納期の遅れが工事現場を通じて原価に及ぶ経路を示した。
- Wiwynnではクラウド向けラックの構成、機器を製造する地域、顧客所在地で集計する地域別収益を区別した。年報の大口顧客記号から顧客の実名を推定していない。

## 根拠と確認範囲

財務資料に加えて年報の事業・リスク・地域・設備の記述や公式製品資料を使用した。各主張に文書のページ、見出し、または本文を探すための語を付けた。比較対象には両社の製品資料を結び付け、重なる製品・工程と比較の限界を記述した。比較対象へのリンクは取引・資本関係を示さない。

個社ページとオンデマンドのCompare企業別HTMLは同じ[調査データ](../src/data/company-research-v01.json)と[根拠の解決処理](../src/lib/company-research.ts)を使う。既存の製品・用途・AIへの関与には[説明データ](../src/data/company-descriptions-v01.json)を引き続き使う。原資料から確認した記述、会社側の説明、Atlas分析を表示し、既存の評価・人間判断は引き継いだ。今回の追加調査は人間レビュー未実施。初期100社の優先順位、確信度、審査履歴を新100社に転記していない。

## 会社別レビュー表

「確認が残る項目」は今回の資料から確定していない具体的な論点。出典列は事業説明の入口で、個別のリスク、比較対象、設備等の出典は各画面の「根拠と確認日」で読める。

| 企業 | 確認した主な製品・サービス | 比較対象 | 確認が残る項目 | 事業説明の出典 |
| --- | --- | --- | --- | --- |
| AAON, Inc. | 屋上設置型空調機、データセンター冷却 | Modexus Solutions, Inc. | 冷却機種別の採算 | [資料](https://investors.theaaongroup.com/files/doc_financials/2024/q4/10-K-2024-Q4.pdf) PDF 物理5ページ |
| ACM Research, Inc. | ウェット処理・洗浄装置、電気めっき装置 | Veeco Instruments Inc. | 地域別の洗浄装置採用率 | [資料](https://www.sec.gov/Archives/edgar/data/1680062/000162828026013231/acmr-20251231.htm) 本文「single wafer cleaning」掲載箇所 |
| ADEKA CORPORATION | 高純度半導体材料・光酸発生剤、基板エッチング装置・薬剤 | Toyo Gosei | 金属化合物の量産採用先 | [資料](https://info.gbiz.go.jp/hojin/edinetDownload?docId=S100YBCU) PDF 物理7ページ |
| Advanced Energy | 精密電力変換機器、電力の計測・制御ソリューション | Comet Holding AG | 設計採用から量産までの期間 | [資料](https://www.sec.gov/Archives/edgar/data/927003/000110465926014731/aeis-20251231x10k.htm) 本文「design win」掲載箇所 |
| Aehr Test Systems | テスト・バーンイン装置、ウェハ用接触・位置合わせ機器 | FormFactor, Inc. | 評価品の量産移行件数 | [資料](https://www.aehr.com/download/34/) PDF 物理6ページ |
| Air Products and Chemicals, Inc. | 工業用ガス、オンサイト製造・供給設備 | Kanto Denka Kogyo | 半導体用途だけのオンサイト契約条件 | [資料](https://www.sec.gov/Archives/edgar/data/2969/000000296925000055/apd-20250930.htm) 本文「on-site」掲載箇所 |
| AIXTRON | 化合物半導体向け成膜装置 | Veeco Instruments Inc. | 材料別の装置稼働率 | [資料](https://www.aixtron.com/investoren/publikationen/2025/en/Annual%20Report%202025.pdf) PDF 物理73ページ |
| Alibaba Group Holding Limited | AI・クラウド基盤、電子商取引プラットフォーム | Tencent Holdings Limited | 外部顧客のAI計算資源利用率 | [資料](https://www.sec.gov/Archives/edgar/data/1577552/000095017025090161/baba-20250331.htm) 本文「cloud intelligence」掲載箇所 |
| Alphabet | Google Cloud Platform、Google Workspace | Microsoft | CloudのうちAI処理だけの採算 | [資料](https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/GOOG-10-Q-Q3-2026.pdf) Google Cloud revenues consist PDF physical 12; printed 12 |
| Amazon | Amazon Bedrock、AWSの計算基盤 | Microsoft | モデル利用サービス固有の利益率 | [資料](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000004/amzn-20251231.htm) 本文「AWS」掲載箇所 |
| American Tower Corporation | 通信サイト、データセンター施設 | Iron Mountain Incorporated | データセンターと鉄塔の契約更新条件の差 | [資料](https://www.sec.gov/Archives/edgar/data/1053507/000105350726000035/amt-20251231.htm) 本文「tenant leases」掲載箇所 |
| Applied Optoelectronics | 光ネットワーク製品、HFCネットワーク製品 | Fabrinet | 拠点別の製品歩留まり | [資料](https://www.sec.gov/Archives/edgar/data/1158114/000143774926005875/aaoi20251231_10k.htm) 本文「vertical integration」掲載箇所 |
| ASUSTeK Computer | PC・携帯機器、マザーボード・基板・カード | GIGA-BYTE Technology Co., Ltd. | サーバー用途に限った製品構成 | [資料](https://doc.twse.com.tw/server-java/t57sb01?step=1&colorchg=1&seamon=&mtype=A&co_id=2357&year=115) HISTORY AND ORGANIZATION PDF physical 11; printed 11 |
| AT&S | IC基板、プリント基板 | TTM Technologies | 新工場の顧客別稼働状況 | [資料](https://ats.net/en/download/annual-report-2024-25/?wpdmdl=44685&refresh=6b0df58e3327f1796076942) PDF 物理51ページ |
| Atlas Copco | 真空装置、真空装置向けサービス | VAT Group | 半導体向けポンプの保守契約率 | [資料](https://www.atlascopcogroup.com/content/dam/atlas-copco/group/documents/investors/financial-publications/english/20260320-annual-report-2025-incl-sustainability-report-and-corporate-governance-report-copy-of-the-official-ESEF-format.pdf) PDF 物理4ページ |
| Bel Fuse Inc. | 電源システム、コネクター・ケーブル・回路保護 | Delta Electronics, | 電源装置の用途別販売構成 | [資料](https://www.sec.gov/Archives/edgar/data/729580/000143774926005354/belfb20251231d_10k.htm) 本文「power solutions」掲載箇所 |
| Belden Inc. | データセンター向け光配線、制御ネットワーク | WESCO International, Inc. | 配線とシステム提案の収益内訳 | [資料](https://www.sec.gov/Archives/edgar/data/913142/000091314226000009/bdc-20251231.htm) 本文「end markets」掲載箇所 |
| Camtek | ウェハ検査装置、形状・寸法計測装置 | Onto Innovation | 同じ試料・条件での欠陥検出性能 | [資料](https://cdn.camtek.com/wp-content/uploads/20-F.pdf) PDF 物理27ページ |
| Celestica Inc. | 設計・製造サービス、データセンター向け基盤・プラットフォーム | Jabil Inc. | 顧客プログラムごとの設計権限 | [資料](https://www.sec.gov/Archives/edgar/data/1030894/000103089426000011/cls-20251231.htm) 本文「hardware platform solutions」掲載箇所 |
| Chipbond Technology | IC実装サービス、IC試験サービス | ChipMOS TECHNOLOGIES INC. | 製品別の設備復旧期間と稼働率 | [資料](https://www.chipbond.com.tw/upload/media/investor/%E8%B2%A1%E5%8B%99%E8%B3%87%E8%A8%8A/113%E5%B9%B4%E8%B2%A1%E5%A0%B1/113%E5%B9%B4%E8%B2%A1%E5%A0%B1_EN/chipbond_consolidated%20report_2024Q4.pdf) PDF 物理28ページ |
| ChipMOS TECHNOLOGIES INC. | 組立・試験、バンプ形成 | Chipbond Technology | デバイス別の試験時間と設備稼働 | [資料](https://doc.twse.com.tw/pdf/202504_8150_AIA_20261202_072605.pdf) PDF 物理26ページ |
| Cognex | 画像センサー・ビジョンシステム | Camtek | 用途別の導入・調整工数 | [資料](https://s2.q4cdn.com/773500753/files/doc_financials/2025/ar/Cognex-2025-Form-10-K.pdf) PDF 物理3ページ |
| Cohu, Inc. | テスト・検査計測製品、自動化・分析ソフトウェア | Teradyne | 温度条件別の試験処理量 | [資料](https://www.sec.gov/Archives/edgar/data/21535/000143774926004339/cohu20251227_10k.htm) 本文「test handlers」掲載箇所 |
| Comet Holding AG | RF電源・プラズマ制御、X線モジュール・検査システム | Advanced Energy | RFとX線それぞれの半導体向け比率 | [資料](https://comet.tech/getContentAsset/5b743cc4-0203-4284-99d3-6359dad03147/8453dbad-8de3-45d3-9ff0-774682f4f15b/Comet-Annual-Report-2022-en.pdf?language=en#page=14) 本文「semiconductor」掲載箇所 |
| Comfort Systems USA, Inc. | 暖房・換気・空調工事、電気工事 | EMCOR | データセンター案件の工事採算 | [資料](https://www.sec.gov/Archives/edgar/data/1035983/000110465926017530/fix-20251231x10k.htm) 本文「fixed price」掲載箇所 |
| Compal Electronics, | ノートPC・モニター、携帯機器・周辺部品 | Quanta Computer | 注文主別の生産・調達条件 | [資料](https://www.compal.com/en-us/ir/consolidated-finance-statement/2025-q4/Compal_Electronics_Inc._-_2025_consolidated_financial_statements.pdf) PDF 物理40ページ |
| Dai Nippon Printing | 半導体用フォトマスク、メタルマスク・光学フィルム | HOYA | 露光方式別の量産採用 | [資料](https://www.global.dnp/content/dam/dnp-global/pdf/en/ir/library/result/dnp_e_26Q2fin.pdf) Electronics PDF physical 6; printed not separately verified |
| Daikin | 空調機器、冷凍・冷却関連機器 | AAON, Inc. | 施設冷却の機種別収益 | [資料](https://www.daikin.com/-/media/Project/Daikin/daikin_com/investor/data/kessan/2026/4Q_brief_report_full_en-pdf.pdf?rev=-1&hash=92139FD7F8C4BC875B7328A4B38EB634) PDF 物理6ページ |
| Dell Technologies | AI向け・汎用サーバー、ネットワーク・ストレージ | Hewlett Packard Enterprise | AI向け構成別のサービス収入 | [資料](https://investors.delltechnologies.com/news-events/press-releases/detail/1665/dell-technologies-delivers-third-quarter-fiscal-2027-financial-results) AI-Optimized Servers Official HTML; no PDF page |
| Delta Electronics, | 電源・ファン・熱管理製品、ICT・エネルギーインフラ | LITE-ON Technology | ラック単位で採用される製品範囲 | [資料](https://doc.twse.com.tw/pdf/202504_2308_AIA_20261202_072644.pdf) PDF 物理48ページ |
| Denka | 球状シリカ・球状アルミナ、フィルム・絶縁樹脂 | Sumitomo Bakelite | 樹脂配合別の採用量 | [資料](https://www.denka.co.jp/eng/pdf/ir/library/20261109_denka_ir_fs_en.pdf) spherical silica PDF physical 5; printed 2 |
| EMCOR | 機械・電気設備工事、建物サービス | Comfort Systems USA, Inc. | 施設用途別の保守契約比率 | [資料](https://emcorgroup.com/application/files/9817/7669/7431/EMCOR_2025_AR_and_Form-10K.pdf) PDF 物理5ページ |
| Emerson | インテリジェント機器・制御システム、設計・最適化ソフトウェア | Rockwell Automation, Inc. | 制御ソフトの契約形態別収入 | [資料](https://www.sec.gov/Archives/edgar/data/32604/000003260425000087/emr-20250930.htm) 本文「intelligent devices」掲載箇所 |
| Ericsson | 通信ネットワーク製品、クラウドソフトウェア・サービス | Nokia Oyj | 無線網の地域別更新時期 | [資料](https://www.ericsson.com/493d11/assets/local/investors/documents/financial-reports-and-filings/20-f-reports/ericsson-20-f-2024.pdf#page=80) 本文「radio」掲載箇所 |
| Fabrinet | 光学パッケージング、精密製造・組立・試験 | Applied Optoelectronics | 発注者の内製・外注比率 | [資料](https://investor.fabrinet.com/static-files/344a06e0-b1f1-4abe-a8f2-3ca44a0ee8e7) Overview PDF physical 6; printed 4 |
| Ferrotec Corporation | 真空シール・石英・セラミックス部品、サーモモジュール | VAT Group | 装置世代ごとの交換需要 | [資料](https://info.gbiz.go.jp/hojin/edinetDownload?docId=S100YJVG) PDF 物理9ページ |
| Flex | 計算システム・液冷ソリューション、電力インフラ・電源システム | Jabil Inc. | データセンター案件での自社設計範囲 | [資料](https://s202.q4cdn.com/732614612/files/doc_financials/2025/ar/Flex_FY25_10-K.pdf) PDF 物理4ページ |
| FormFactor, Inc. | 試験・計測技術、信頼性・量産試験支援 | Aehr Test Systems | 製品別の再設計・交換周期 | [資料](https://www.sec.gov/Archives/edgar/data/1039399/000103939926000009/form-20251227.htm) 本文「probe cards」掲載箇所 |
| Fujifilm | CMPスラリー・CMP後洗浄剤、現像液・層間絶縁膜材料 | ADEKA CORPORATION | 材料別の顧客認定状況 | [資料](https://www.fujifilm.com/be/en/business/semiconductor-materials/cmp) 本文「CMP」掲載箇所 |
| GIGA-BYTE Technology Co., Ltd. | AI・GPUサーバー、ラックサーバー・サーバー用基板 | Super Micro Computer | ラック単位の受注・出荷構成 | [資料](https://doc.twse.com.tw/pdf/202504_2376_AIA_20261202_072417.pdf) PDF 物理37ページ |
| Hamamatsu Photonics | フォトダイオード・画像センサー、計測機器 | Cognex | 素子と完成解析装置の用途別売上 | [資料](https://www.hamamatsu.com/content/dam/hamamatsu-photonics/sites/documents/01_HQ/ir/financial-information/results-briefing/h_ir_261110_se_en.pdf#page=25) 本文「failure analysis」掲載箇所 |
| Hewlett Packard Enterprise | サーバー・ネットワーク製品、ハイブリッドクラウド | Dell Technologies | 共同設計システムの保守収益 | [資料](https://investors.hpe.com/~/media/Files/H/HP-Enterprise-IR/documents/governance/annual-report-on-form-10K-2025.pdf) PDF 物理11ページ |
| HIROSE ELECTRIC CO., LTD. | 多極コネクター、同軸コネクター・半導体テスト製品 | Japan Aviation Electronics | 用途別の設計採用件数 | [資料](https://info.gbiz.go.jp/hojin/edinetDownload?docId=S100YJDW) PDF 物理5ページ |
| Hitachi | IT製品・デジタルサービス、エネルギー・計測システム | Siemens Aktiengesellschaft | デジタルサービスの継続利用率 | [資料](https://www.hitachi.com/content/dam/hitachi/global/en/ir/media/library/integrated/2025/ar2025e_08.pdf#page=1) 本文「Lumada」掲載箇所 |
| Hon Hai Precision Industry Co., Ltd. | クラウド・ネットワーク機器、液冷システム | Quanta Computer | 液冷を含む構成の顧客別契約範囲 | [資料](https://doc.twse.com.tw/pdf/202504_2317_AIA_20261202_072339.pdf) PDF 物理2ページ |
| Honeywell International Inc. | 建物自動化・エネルギー管理、産業制御・検知製品 | Siemens Aktiengesellschaft | 半導体工場向け施設制御の売上比率 | [資料](https://www.sec.gov/Archives/edgar/data/773840/000077384026000013/hon-20251231.htm) 本文「building automation」掲載箇所 |
| HORIBA | 材料・半導体向け計測、環境・医療向け分析 | INFICON | 半導体用と他用途で共用する研究設備 | [資料](https://info.gbiz.go.jp/hojin/edinetDownload?docId=S100XSIJ) PDF 物理7ページ |
| HOYA | 半導体用マスクブランクス、HDD用ガラス基板 | Dai Nippon Printing | 顧客集中の対象となる製品内訳 | [資料](https://ssl4.eir-parts.net/doc/7741/tdnet/2901247/00.pdf) マスクブランクス PDF physical 5; printed not separately verified |
| HP Inc. | パーソナルシステム、プリンティング | Lenovo Group Limited | AI対応端末の用途別利用状況 | [資料](https://www.sec.gov/Archives/edgar/data/47217/000004721726000051/hpq-20260731.htm) 本文「supplies」掲載箇所 |
| Hubbell Incorporated | 電力会社向け製品、電気設備製品 | Powell Industries, Inc. | 施設向けと電力網向けの個別採算 | [資料](https://investor.hubbell.com/ar2025/docs/HUBB031_2026_Form_10-K_Bookmarked.pdf) electrical PDF physical 4; printed 3 |
| International Business Machines Corporation | ソフトウェア・ITインフラ、コンサルティング | Oracle Corporation | 移行後のサービス契約期間 | [資料](https://www.sec.gov/Archives/edgar/data/51143/000005114326000010/ibm-20251231.htm) 本文「hybrid cloud」掲載箇所 |
| Ichor Holdings | 流体供給サブシステム、溶接品・関連部品 | Ultra Clean | 装置メーカー別の内外製範囲 | [資料](https://ir.ichorsystems.com/media/document/c5587c84-66d1-43e8-9fc4-63e6d641cc15/assets/3f535861-6fbb-44aa-9ab1-41f5d450f61d.pdf) PDF 物理5ページ |
| INFICON | ガス分析・漏れ検査、薄膜監視・工程制御 | MKS Inc. | 製品別の校正・交換収入 | [資料](https://ir.inficon.com/media/document/ca0d67c9-dab4-4eab-8c05-b0e2c3c54305/assets/IFCN_Q3_Presentation.pdf) gas analysis PDF physical 5; printed 5 |
| Inventec | ノートPC・デスクトップ、企業・クラウド向けデータセンター機器 | Compal Electronics, | 大口顧客名とサーバーの内訳 | [資料](https://doc.twse.com.tw/pdf/202504_2356_AIA_20261202_071800.pdf) PDF 物理63ページ |
| IPG Photonics | レーザーソリューション | nLIGHT | 内製部品ごとの設備稼働率 | [資料](https://www.sec.gov/Archives/edgar/data/1111928/000111192826000040/ipgp-20251231.htm) 本文「vertically integrated」掲載箇所 |
| Iron Mountain Incorporated | 情報管理・デジタルサービス、データセンター・IT資産管理 | American Tower Corporation | データセンター新設分の賃料開始時期 | [資料](https://www.sec.gov/Archives/edgar/data/1020569/000102056926000013/irm-20251231.htm) 本文「storage rental」掲載箇所 |
| Jabil Inc. | エンジニアリング・製造、サプライチェーン支援 | Flex | 案件ごとの部品在庫負担 | [資料](https://www.sec.gov/Archives/edgar/data/898293/000162828026067038/jbl-20260831.htm) 本文「turnkey」掲載箇所 |
| Japan Aviation Electronics | コネクター | HIROSE ELECTRIC CO., LTD. | サーバー向け機種の採用先 | [資料](https://contents.xj-storage.jp/xcontents/AS06160/a66e3791/ba33/4b63/b6c4/d230d83654fd/140120261027557028.pdf) コネクタ PDF physical 4; printed not separately verified |
| Kanto Denka Kogyo | 半導体用特殊ガス、電池材料・化学品 | Air Products and Chemicals, Inc. | 製品ごとの価格転嫁条件 | [資料](https://contents.xj-storage.jp/objects/AS01440/52f12cc3/01dc/4535/a065/86475edfddad/ir_j.zip) PDF 物理6ページ |
| King Yuan Electronics Co., Ltd. | ICテスト、IC加工・包装関連 | Powertech Technology | 試験単体と包装を含む受注の内訳 | [資料](https://www.kyec.com.tw/Common/Download?faname=CE9C12F9789DF09DB07AD813BD54756840C70757461C04D4AA66A6DAB85D07F2E0215F5A1240540F0BA9F02A356BEB08A345F388D64FD913C0AFA4CA7C022367C7B713C15DE145B17A60257F9E7DEA3DC66EF82B2BCB469A458496347D305D60) 主要業務 PDF physical 10; printed 10 |
| Lenovo Group Limited | PC・ワークステーション等の端末、サーバー・ストレージ | Dell Technologies | 液冷採用案件の保守費用 | [資料](https://investor.lenovo.com/en/financial/results/presentation_2627_q1.pdf#page=19) 本文「Neptune」掲載箇所 |
| LITE-ON Technology | クラウド計算向け電源管理、光電子・ネットワークモジュール | Delta Electronics, | バックアップ電源と液冷の個別販売額 | [資料](https://www.liteon.com/upload/media/ir/annual/2025%20LITEON%20Anual%20Report.pdf) PDF 物理114ページ |
| Meta Platforms | アプリ・コミュニケーションサービス、VR・AI関連プラットフォーム | Alphabet | 推薦と広告それぞれのAI投資回収 | [資料](https://d18rn0p25nwr6d.cloudfront.net/CIK-0001326801/b919eb05-86d9-4412-a8ff-308be1afb070.pdf) PDF 物理20ページ |
| Microsoft | Azure、Microsoft 365クラウド | Alphabet | 地域別の電力確保と実稼働までの期間 | [資料](https://www.microsoft.com/en-us/Investor/earnings/FY-2027-Q1/press-release-webcast) PRODUCT AND SERVICE OFFERINGS REVENUE Official HTML; no PDF page · 製品・サービス区分の根拠 |
| Mitsubishi Chemical Group | 情報電子向け機能材料、高機能エンジニアリングプラスチック | Mitsui Chemicals | 装置部品用材料の半導体向け構成 | [資料](https://www.mcgc.com/english/ir/pdf/02778/03022.pdf) Information Electronics PDF physical 4; printed not separately verified |
| Mitsui Chemicals | 半導体・光学材料、ICTフィルム・シート | Mitsubishi Chemical Group | 個々の電子材料の原料価格転嫁条件 | [資料](https://jp.mitsuichemicals.com/content/dam/mitsuichemicals/sites/mci/documents/release/2026/kessan_261111e.pdf) ICT films PDF physical 4; printed not separately verified |
| MKS Inc. | 圧力・流量・ガスの計測制御、RF電源・工程ソリューション | INFICON | 装置用サブシステムに含まれる自社製部品 | [資料](https://www.sec.gov/Archives/edgar/data/1049502/000119312526066820/mksi-20251231.htm) 本文「vacuum solutions」掲載箇所 |
| Modexus Solutions, Inc. | データセンター冷却製品、商業空調関連製品 | AAON, Inc. | 冷却方式別の設置・運転条件 | [資料](https://www.sec.gov/Archives/edgar/data/67347/000110465926066795/mod-20260331x10k.htm) 本文「data center」掲載箇所 |
| Nidec | HDD用スピンドルモーター、その他の小型精密モーター | HOYA | HDD用途に限った出荷先別数量 | [資料](https://www.nidec.com/files/user/www-nidec-com/ir/library/earnings/2026/FY25Q4_3_en.pdf) Small precision motors PDF physical 6; printed 3 |
| Nitto Denko | 半導体工程用テープ・封止材、HDD周辺材料 | Sumitomo Bakelite | 工程別テープの認定・切替期間 | [資料](https://www.nitto.com/us/en/markets/industry/electronic/) Electronic Devices Related Products / Semiconductor and HDD materials Official HTML; no PDF page |
| nLIGHT | 高出力レーザー | IPG Photonics | 先進製造のうち電子部品加工の比率 | [資料](https://d18rn0p25nwr6d.cloudfront.net/CIK-0001124796/5ea89fce-282f-4790-b182-05215bc00d07.pdf) PDF 物理9ページ |
| Nokia Oyj | 光伝送・IPネットワーク、データセンタースイッチ・運用自動化 | Ericsson | 顧客層別の光・IP案件構成 | [資料](https://www.nokia.com/system/files/2026-03/nokia-form-20-f-2025.pdf#page=143) 本文「optical」掲載箇所 |
| Nova Ltd. | 材料・光学・化学計測 | Onto Innovation | 採用事例の対象ラインと横展開 | [資料](https://www.sec.gov/Archives/edgar/data/1109345/000117891326000434/zk2634348.htm) 本文「metrology」掲載箇所 |
| Novanta Inc. | 精密製造向け技術、ロボティクス・自動化技術 | SANYO DENKI CO., LTD. | 製品別の最終装置と認定期間 | [資料](https://investors.novanta.com/news/news-details/2026/Novanta-Announces-Financial-Results-for-the-Third-Quarter-2026/default.aspx) About Novanta Official HTML; no PDF page |
| Onto Innovation | 3D計測・欠陥検査、工場分析・露光 | Camtek | 装置別の単一調達部品 | [資料](https://s24.q4cdn.com/480160064/files/doc_financials/2025/ar/onto-innovation-annual-report-25-web-IR.pdf) PDF 物理10ページ |
| Oracle Corporation | Oracle Cloud、企業向けアプリケーション | Microsoft | クラウド移行済みワークロードの構成 | [資料](https://www.sec.gov/Archives/edgar/data/1341439/000095017025087926/orcl-20250531.htm) 本文「cloud services」掲載箇所 |
| Pegatron | コンピューター関連OEM | Compal Electronics, | 特定ブランドとの契約・設計分担 | [資料](https://www.pegatroncorp.com/media/20260415070755889_2025%20Consolidated%20Financial%20Report%20EN.pdf) PDF 物理108ページ |
| Powell Industries, Inc. | 配電・制御・監視システム、電気機器の保護設備 | Hubbell Incorporated | 個別案件の設計変更費用の負担 | [資料](https://www.sec.gov/Archives/edgar/data/80420/000008042025000152/powl-20250930.htm) 本文「fixed-price」掲載箇所 |
| Powertech Technology | IC実装・組立、ICテスト・ターンキー | ChipMOS TECHNOLOGIES INC. | パッケージ方式ごとの設備転用可能性 | [資料](https://doc.twse.com.tw/server-java/t57sb01?step=1&colorchg=1&seamon=&mtype=A&co_id=6239&year=115) GENERAL INFORMATION PDF physical 10; printed not separately verified |
| Quanta Computer | ノートPC、サーバー・クラウド計算関連製品 | Inventec | 顧客ごとのラック組立・保守範囲 | [資料](https://doc.twse.com.tw/server-java/t57sb01?step=1&colorchg=1&seamon=&mtype=A&co_id=2382&year=115) 公司沿革 PDF physical 10; printed 8 |
| Rockwell Automation, Inc. | 産業用自動化、製造のデジタル化 | Siemens Aktiengesellschaft | 地域別の販売店経由率 | [資料](https://www.sec.gov/Archives/edgar/data/1024478/000102447825000116/rok-20250930.htm) 本文「distributors」掲載箇所 |
| Sanmina | 設計・部品・システム製造、修理・物流・アフターサービス | Jabil Inc. | 修理・物流を含む受託案件の構成 | [資料](https://d18rn0p25nwr6d.cloudfront.net/CIK-0000897723/523901c5-5dc6-41de-ad0c-3359b5124f40.pdf) Business Overview PDF physical 4; printed 4 |
| SANYO DENKI CO., LTD. | 冷却ファン・電源機器、サーボモーター・アンプ | Delta Electronics, | ファンの機器用途別構成 | [資料](https://info.gbiz.go.jp/hojin/edinetDownload?docId=S100YCEQ) PDF 物理7ページ |
| Siemens Aktiengesellschaft | 産業自動化・デジタル技術、インフラ技術 | Rockwell Automation, Inc. | 自動化の機器販売と継続サービスの内訳 | [資料](https://www.lobbyregister.bundestag.de/media/8b/5e/873234/Siemens_Bericht_GJ2025.pdf) 1. Organisation des Siemens-Konzerns und Grundlagen der Berichterstattung PDF physical5 / management report printed3 |
| Stella Chemifa | フッ化物製品、化学品物流 | Kanto Denka Kogyo | 薬品別の供給・配送網 | [資料](https://www.stella-chemifa.co.jp/files/corporate%20info%20Japanese20240701.pdf#page=7) 本文「高純度」掲載箇所 |
| Sumitomo Bakelite | 半導体封止材・ボンディングペースト、感光性材料・基板材料 | Denka | 次世代パッケージでの材料認定 | [資料](https://www.sumibe.co.jp/ir/library/result/files/2026/1104_01.pdf) 半導体関連材料 PDF physical 4; printed not separately verified |
| SUMITOMO CHEMICAL COMPANY, LIMITED | 半導体プロセス・化合物半導体材料、光学製品・高純度材料 | Mitsui Chemicals | ICT分野の半導体・光学別採算 | [資料](https://info.gbiz.go.jp/hojin/edinetDownload?docId=S100YAUO) PDF 物理6ページ |
| Super Micro Computer | サーバー・ストレージ・スイッチ、電源・冷却を含むシステム | GIGA-BYTE Technology Co., Ltd. | ラック一式とサーバー単体の契約構成 | [資料](https://www.sec.gov/Archives/edgar/data/1375365/000137536525000027/smci-20250630.htm) 本文「building block」掲載箇所 |
| Tencent Holdings Limited | Tencent Cloud | Alibaba Group Holding Limited | クラウド単体の外販収入・設備利用率 | [資料](https://static.www.tencent.com/uploads/2026/04/09/62d786fcf3d3c8cb7e54791ee95439ac.pdf#page=130) 本文「FinTech」掲載箇所 |
| Teradyne | 自動テスト装置、ロボティクス | Advantest | デバイス別テスター再利用率 | [資料](https://www.sec.gov/Archives/edgar/data/97210/000119312526059002/ter-20251231.htm) 本文「semiconductor test」掲載箇所 |
| Tokyo Ohka Kogyo | フォトレジスト等の電子機能材料、高純度化学薬品 | Toyo Gosei | 露光世代ごとの量産認定 | [資料](https://www.tok.co.jp/application/files/1517/7061/1184/q4_2512.pdf) 経営成績に関する説明 / フォトレジスト; セグメント情報 / 高純度化学薬品 PDF physical4 / printed2 and physical15 / printed13 |
| TOPPAN Holdings Inc. | 情報・生活産業向け製品、半導体パッケージ基板（FC-BGA） | AT&S | FC-BGAの用途別設備稼働 | [資料](https://info.gbiz.go.jp/hojin/edinetDownload?docId=S100YIAY) PDF 物理5ページ |
| Toyo Gosei | 感光性材料、高純度溶剤 | Tokyo Ohka Kogyo | 半導体と表示用途別の材料構成 | [資料](https://www.toyogosei.co.jp/news/20260508_FY2025financial_results.pdf) PDF 物理4ページ |
| TTM Technologies | PCB・基板、RF部品・マイクロ電子組立 | AT&S | 試作から量産に移る案件の比率 | [資料](https://www.sec.gov/Archives/edgar/data/1116942/000095017025102042/ttmi-20250630.htm) 本文「printed circuit boards」掲載箇所 |
| Ultra Clean | 装置用サブシステム・部品、高純度洗浄・分析サービス | Ichor Holdings | 装置の新設と部品整備からの収入内訳 | [資料](https://www.uct.com/investors/news/news-details/2026/Ultra-Clean-Reports-Third-Quarter-2026-Financial-Results/default.aspx) About Ultra Official HTML; no PDF page |
| USHIO INC. | 露光用ランプ・光学光源、露光装置・光源保守 | Onto Innovation | 光源方式別の既設機・保守構成 | [資料](https://www.ushio.co.jp/documents/ir/library/brief_note/2026/brief_note_pdf_64_02.pdf) 露光用ランプ PDF physical 4; printed not separately verified |
| VAT Group | 真空バルブ | Atlas Copco | 保守契約の対象となる既設機の割合 | [資料](https://www.vatgroup.com/files/live/sites/vat/files/Investor%20relations/annual-report/2025/vat-annual-report-2025.pdf) PDF 物理40ページ |
| Veeco Instruments Inc. | レーザーアニール・成膜装置、エッチング・洗浄・露光 | AIXTRON | 輸出区分ごとの納入所要期間 | [資料](https://ir.veeco.com/news-and-events/news-details/2026/Veeco-Reports-Third-Quarter-2026-Financial-Results/default.aspx) About Veeco Official HTML; no PDF page |
| WESCO International, Inc. | 電気・通信インフラ製品の流通、物流・サプライチェーン支援 | Belden Inc. | プロジェクト単位の在庫負担と回転 | [資料](https://www.sec.gov/Archives/edgar/data/929008/000092900826000008/wcc-20251231.htm) 本文「supply chain」掲載箇所 |
| Wiwynn | 計算・ストレージ製品、ラックソリューション | Quanta Computer | 匿名の大口顧客別の製品・契約条件 | [資料](https://doc.twse.com.tw/pdf/202504_6669_AIA_20261202_064604.pdf) PDF 物理71ページ |

## 先行commit fe1e9f5 の検証とレビュー状態

- 正式validateと標準buildが最終入力で成功。制限環境での先行実行はPagefindの出力時にWindowsのアクセス拒否で終了した。通常のファイルアクセスで成功した最終実行には、Pagefindディレクトリの事前作成を使っていない。
- 追加100社の500項目を個社とCompareの両方で検査した。両画面合計1,000項目のリンク先と資料位置の組み合わせを、出力HTMLから独立に読み戻して照合した。
- 基準版から変わった企業別HTMLは追加100社の個社ページとCompare用企業別asset各100件。初期100社の個社・asset、Compare共通画面、共通JS/CSSは実バイト一致。検索は205 URL。検索本文の追加に伴いPagefindの索引は更新される。
- 追加100社のCompare個社asset合計で583,623 B増えた。共通shellは38,499 B、最大4社の初回取得は308,153 Bで、既存上限330,509 B以内。診断HTMLは1,385,977 B。財務は191社・1,510件のまま。人間による既存779判断と検証サンプル87件も維持した。
- 3幅の実ブラウザQAは未完了。レビュー対象はComet、EMCOR、Wiwynn、MicrosoftおよびCompare。専用Previewから取得した個社200件・追加企業asset100件・Compareの計301ファイルは最終distとSHA一致した。Computer UseがWindowsで現在URLを確定できず、今回の画面操作・折り返し・出典開閉の合格は記録していない。

## 比較対象とリスクの再調査

比較対象に指定できるのは200社。追加100社には製品説明が参照する資料を、初期100社には製品の主張を直接支えるEvidenceの資料と該当箇所を使う。事業上の関係を選ぶ際には会社自身の競合記述、製品市場の重なり、工程上の補完、共通の設備需要を区別した。今回の100組は順に1組、71組、10組、18組。

| レビューする箇所 | 原資料の記述 | Atlasで検討した影響 |
| --- | --- | --- |
| Tencentの事業継続 | 年報Corporate Governance Report「7. Business continuity risk」（印刷109ページ）。サーバーや通信・電源の中断は、金融サービスと産業向けサービスを特に脅かす。越境データ規制は同報告「3. Regulatory and compliance risk」（印刷107ページ）で別に扱う。 | 障害中に決済や企業向けサービスを継続するには、代替拠点と復旧対応に費用がかかる。 |
| Alibabaの取引成立 | Form 20-FのItem 3.Dに、Alipayへの決済処理・代金預かりの依存と利害が一致しないリスクがある。通信基盤の中断についても別の記述がある。 | 買い手が注文しても決済が完了しなければ、出店者の販売機会が失われる。設備投資を部門別に追跡する際の限界は追加の確認項目に残した。 |
| TeradyneとAdvantest | Teradyneの10-K「Item 1 · Competition · Semiconductor Test」は競合としてAdvantestとCohuを挙げる。Advantest側のテスターの説明には、初期100社にある同社の製品Evidenceを結び付けた。 | SoC・メモリーの電気試験装置で比較する。産業用ロボットにはこの競合判断を広げない。 |
| Powertech Technologyの封止・試験 | 2025年連結財務諸表の監査報告（PDF物理4ページ）は、契約資産と売上を毎月の進捗で認識する際の手作業と見積りに触れる。 | 監査人の指摘にはその旨を表示した。パッケージ方式が変わったときの設備転用の難しさはAtlasの分析として別に読める。 |

100社のリスク欄は204の記述を含む。会社側の説明98件には明示されたリスクのほか、顧客集中、材料費の上昇、設備計画など会社が報告した事業条件も含む。一次資料で確認した事実4件とAtlas分析102件には別のラベルを付けた。資料の見出し・ページと確認日は記述ごとに開ける。分析に用いた製品資料は分析の前提を支える。発生確率、損失額、顧客の実名、全製品での競合関係は推計していない。人間によるこの研究本文の評価は未実施。

### 訂正後の検証と残る確認範囲

Node 22.23.4・npm 10.9.9で正式validate（secret scanを含む）と標準buildが成功した。個社とCompareの生成HTMLで各604件の本文・表示区分・資料位置を検査した。先行commitの全201成果物を基準に、追加100社のriskとcomparisonだけに新しいSHAを記録した。初期100社の個社・Compare用HTML、共通shellとJS/CSS、および追加100社のbusiness・operations・positionの各節は先行版と一致した。検索の205 URLを維持し、追加100社の検索本文が更新された。Compare診断HTMLは1,385,977 B、shellは38,499 B、最大4社の初回取得は308,153 Bだった。

今回の専用Previewでは、Tencent、Alibaba、Teradyneの各ページで会社側の説明・Atlas分析・資料の展開を1024／390／360pxで操作した。Teradyneの比較先リンクからAdvantestのページへ移動でき、2社を指定したCompare詳細でも両社の根拠を開けた。確認した幅でdocumentの横はみ出しは0。残り97社は生成HTMLを検査した。先行版で行った画面確認は、実バイトが一致した部分だけに適用できる。今回は外部の出典リンクをすべて画面から開く検査や、リスクの発生確率の評価は行っていない。
