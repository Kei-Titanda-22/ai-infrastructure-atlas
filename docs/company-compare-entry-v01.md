# Compare入口の互換性修正 v01

PR #212の旧head `bca8fdacff31a91378f4cd276f4cc83e4be7b901`で、新100社の候補が旧画面にも現れる一方、旧画面の財務payloadは旧100社向けのため、Novaなどの収録済み財務が「時系列未収録」になっていた。説明文の2～4社と旧画面の5社上限も食い違っていた。コードとChromeの実画面で両方を再現した。

## モード別契約

|入口|選択対象と上限|互換性・案内|
|---|---|---|
|`/compare/`、旧100社だけを指定したviewなしURL|旧100社、2～5社|企業と選択順を保持。説明・状態表示・実際の上限を一致させる。|
|新100社のIDを含むviewなしURL|200社対応Evidence、2～4社|view=evidenceへ接続し、登録済みの財務assetを読む。ids・詳細指定・その他query・hashを入口で切り捨てない。|
|明示的な`view=evidence`、旧画面の「200社の根拠付き比較へ」|200社、2～4社|選択順とURL復元を維持。5社指定なら先頭4社を選び、超過理由を表示する。|

旧画面の自由検索は旧100社に限定する。新100社の財務は常設のEvidence入口から選択できる。旧画面の5社指定を案内リンクでEvidenceへ移す際、入口では5社分のIDを保持し、Evidence parser自身が上限理由を表示する。財務値・利益定義・比較可否判定・Evidence rendererは変更しない。

## 検証と変更範囲

純粋な入口判定・候補選別のfocused testは旧100社のURLと新100社全ID、未知ID、選択順、5社指定の境界を検査する。生成HTMLは新しいexact SHAを確認し、指定した2説明・1案内・1旧100社ID配列・2 script URLだけを限定復元すると、旧headのHTML全体SHA `b8ed41c4bb82d0b5ecba08d6774f0f801cb683cab24506c480332c368a364ef0`に一致する。欠落・重複・無関係な本文／URL／属性／財務JSON変更の6ケースは、raw SHAと内側の出現数／旧HTML全体SHAで拒否する。既存freezeとv17の限定shell復元・7不正ケースは保持する。

Compareは1,385,977 B、旧head比+1,519 B、既存上限1,387,986 B内。増分は入口説明・案内と旧100社selector registryであり、財務数値の追加ではない。201 Evidence成果物、企業詳細200ページ、他409 HTML、chart scriptは旧headとraw一致。Compareの2 entry scriptが変わり、共有入口module1件が増え、共通JS/CSSは15件になった。他12件はraw不変。実配信shell・個社asset・4社cold load上限は保持する。

正式validateは既存Pythonを子プロセスPATHへ明示した実行で成功。最初のPATH不備による中断ログは別保存した。Windows標準npm run buildはAstro完了後のPagefind PermissionDeniedでexit101。最終成功2回はPagefind出力先の事前作成付きclean pipelineであり、標準buildの2回成功ではない。両成功回は同一入力592件、digest `cf03c1a15ba43ab3c8c570827da1b7741d215942a296b354390aa5e1ceacd6fd`。201成果物・200詳細・410 routes・15共通JS/CSS・205検索URLとdecoded内容が一致する。一方Pagefind entry JSONと片側各3ファイルのraw差分は保持する。原因確定や全dist byte一致を主張しない。

実画面QA時のdist673件と専用PreviewのHTTP実バイトを全件照合した。Chromeで旧5社URL、新IDを含むURLの自動接続、案内リンク、Novaの自由選択と財務9行（最新2026 Q3、売上287.841・営業利益92.833百万USD、32.3%）、4社上限・超過理由、選択順・URL再読込を実操作した。1024／390／360pxの両モードで説明と上限が一致し、確認範囲のdocument横overflow・サイト由来console errorは0。外部一次資料リンク先は開いていない。画面出力は確認したが画像ファイルは保存していない。不変のページ・chart・Evidence assetに限り旧QAを継承し、全200社の実ブラウザ確認とはしない。

## 公開前の留保と証拠

財務は191社・1,510件、旧100社797件、新100社中91社713期を保持。原本、過去ログ、freeze、人間判断は未変更。旧Linux run [46992336670](https://github.com/Kei-Titanda-22/ai-infrastructure-atlas/actions/runs/46992336670)は旧headだけの成功証拠である。本訂正の最終headについては通常push後の自動Linux標準検証とartifactを別に確認するまで未確認とする。Draftを維持し、Ready化・merge・deployは行わない。

[入口fixture](../scripts/fixtures/company-compare-entry-v01.json)、[focused test](../scripts/test-company-compare-entry.mjs)、[証拠manifest](verification/atlas-company-expansion-v01-evidence-manifest.json)の`compareEntryReviewCorrection`を参照。Git管理外の証拠は専用フォルダ内の`pr212-legacy-entry-correction-v01`へ追記し、旧証拠を上書きしていない。

最終stage検査で新規3ファイル末尾の余分な空行を除去した。旧ログ・索引は保持し、訂正後入力で正式validateと事前作成付きclean pipelineを2回実行した。`pr212-legacy-entry-handoff-v01/final-lf-validation`の保存後実バイト索引は別プロセスで検証済み。Compare HTML、共通15 JS/CSS、201 Evidence成果物と200詳細ページは実画面QA時とraw一致し、その範囲でQAを再利用する。Pagefindのentry JSONと片側各3ファイルのraw差分は別記し、新たな全画面QA・全dist byte一致を主張しない。
