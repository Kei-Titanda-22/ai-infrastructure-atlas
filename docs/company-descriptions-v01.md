# Company descriptions v0.1

Baseline: `bfb2c984c907ba42b72ce731c82b71d13f28e50d`. Research started on 2026-12-03 JST; exact start and actual checks are retained in the external evidence folder. This is a business-description update, not a new financial-recency audit.

## Reader-visible change

The additional 100 companies now have company-specific Japanese summaries, 191 product/service entries with their purposes, and a separately labelled Atlas interpretation of their infrastructure role. Their existing financial-registration notes move into a collapsed supplement. Unsupported competitive advantages, risks, customers, ownership edges, market ranks and scores are not added. An unreviewed risk section explicitly does not mean there are no risks.

`src/data/company-descriptions-v01.json` is the canonical description source. One component uses it on company pages and in the company-specific Compare assets. The directory derives only short product labels from the same data. Full narratives are not copied into Compare's common selection payload or the directory's search attributes. The historical registration JSON and its review dates are retained; description-source check dates are separate.

The 76-company/152-claim preparation is retained and linked through Source and inherited Claim IDs. Nine additional official business/product references cover ACM Research, Belden, Comet, Modexus (registered ID `modine`), Tencent, GIGABYTE, Inventec, Wiwynn and Nitto. Their Source Policies remain pending for automated retrieval/republication; a read and independent factual paraphrase is not a standing download licence. Original PDFs/HTML/images remain outside Git.

## Audit scope and remaining limits

All200 registered companies were checked mechanically for nonempty effective products, finance-only summaries, name-stripped duplicate summaries and generated product sections. No such empty/duplicate section remains. Existing100 pages and their explanations are retained byte-for-byte. This structural audit is not a new exhaustive primary-source review of every legacy claim.

The new100 have source-linked basic business descriptions, including all nine without registered finance. This does not complete their whole research or human review: the new-cohort human-review count remains0. Product catalogues, named customers, beneficial ownership, ranking, competitive advantage and individual risks are not exhaustively established. General-purpose suppliers are not automatically called AI-only businesses. The exact reference heading/page/check date and direct/indirect Atlas interpretation are recorded per company in the canonical JSON. Earlier preparation dates are not silently promoted to a new human review.

Factual descriptions are independent paraphrases. Company promotional claims of leadership or future capability are not adopted as facts or subjective scores. The representative content review includes the saved Fabrinet Business page, Siemens management report and Sumitomo Bakelite material descriptions, together with official Web business/product bodies. Source-linked coverage and independent re-reading of every entire report are different measures.

## Preserved contracts and measured output

- Financial history remains1,510 records/191 issuers; original100/797 and all prior histories unchanged. All200 exact financial-section HTML slices match the published baseline.
- New100 detail pages and their100 Compare assets change for descriptions and provenance; the directory changes for product labels/search keywords. The old100 detail pages, old100 assets, shell, chart script and all15 shared JS/CSS files are raw-identical.
- Compare diagnostic stays1,385,977 B, SHA-256 `d08fa0ae1bf9ce5d5a8888a751b166ed140c9bbefed362e43268ed73ed0db948`, within1,387,986 B. Shell38,499 B; maximum four-company raw cold load308,153 B within330,509 B. Per-company raw100,000 B/gzip15,000 B limits are retained. No successor capacity relaxation is needed.
- A new exact201-artifact freeze protects the current output. Exact inserted descriptions, review messages and content-state changes restore every changed asset to its complete predecessor SHA. Missing/duplicated descriptions and unrelated URL/body/attribute changes fail even when the current expected SHA is altered in a negative fixture. Existing freezes, v17 bounded restoration and historical negative cases remain intact.
- Source-registry additions require mechanical coverage/triage digests to be regenerated. The779 triage records and87 reviewed validation records remain exact; no classification or human judgement is re-authored.

## Local verification and QA

Node22.23.4/npm10.9.9, fixed lockfile `68bccf4cd414b45c7f99b582c6eb46457afd002087e70994ca2e085838997f4b`, dedicated physical `node_modules`. Formal validate including secret scan, description/Compare/Japanese generated-HTML gates, search, Atlas and chart-label gates pass.

A real standard `npm run build` attempt, before the final directory search-payload refinement, completed Astro but failed in Pagefind with Windows PermissionDenied/exit101. Its log and input snapshot remain failure history. Two final clean pipelines explicitly precreated the Pagefind output directory after Astro; Astro, Pagefind and the same downstream `--dist` gates all exited0. These are not two successful standard npm builds. Final input598 files/digest `e3d6467b13efc3c117c259faa7581e5e70c8fa75b3f01d56e69408af7d3eb20b` is identical for both successes. Linux standard CI and publication have not been run.

Both final pipelines match201 Compare artifacts,200 detail pages,410 routes,15 common JS/CSS and205 Pagefind URL/decoded-fragment contents. Whole dist has675 files per run; one same-name Pagefind file differs raw and each side has3 unique files. This is not whole-dist byte identity or Windows/Linux equivalence.

The dedicated Preview was verified675/675 against final dist. The first server-start attempt was transient and returned only483 matches with connection refusals; it is retained separately. The installed Astro agent-default background mode was identified, then the same dedicated Preview was kept in the foreground for the complete matching pass. Other Previews were untouched.

Computer Use checked Microsoft, Fabrinet, AAON, Sumitomo Bakelite, Comet, Siemens, Wiwynn, Nitto and Tencent at1024/390/360px (27 company-width checks), with fonts loaded. Measured document/description horizontal overflow and description clipping candidates were0. Displayed screenshots were visually inspected; screenshot files were not saved. Mixed four-company Compare at all three widths displays the same descriptions and references, including finance-unregistered companies. Limit reason, order/reload restoration, summary/detail,44px Evidence marker/Escape/focus, directory product search/country filter/sort and English/Japanese Pagefind/result navigation/clear/zero results were exercised. Console errors in the dedicated tab:0. External-source link correspondence was checked; Preview QA opened0 external targets. Research Web/PDF reads are separate.

Unchanged legacy financial layouts, Kioxia font/resize label behaviour and Atlas controls inherit prior QA only through the exact matching pages/sections/scripts. No all200-company, all-width visual-QA or exhaustive clipping claim is made.

The external evidence index hashes saved bytes after closing files, excludes itself/sidecar and the committed manifest, and is independently re-read. No push, PR or publication is part of this change.
