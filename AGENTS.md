# AI Infrastructure Atlas

- プロジェクトの最上位ルールは [Atlas憲法](docs/constitution.md) に従う。
- [企業詳細ページの構成](docs/design-system-v04.md#企業詳細の恒久仕様) は全企業に共通する恒久仕様。新規企業も `src/pages/companies/[id].astro` を使い、追加時期や資料の有無で別のテンプレートに分けない。
- 企業情報の追加・更新では、共通のセクション順、横並びのページ内ナビ、1カラム構成を維持する。構成自体を変更する場合は、ユーザーの明示指示を受け、恒久仕様と生成HTMLの検査も合わせて更新する。
