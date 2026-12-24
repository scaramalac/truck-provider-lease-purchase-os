# software-factory — wiring 3-of-5 opened (PR #149 legal-workflow); shape census complete — 2026-12-24
**Lane:** software-factory · **Type:** execution report + census publication

## Census of the five-file wiring surface (shape-classified, byte-examined)

1. documents.ts — MERGED — upload-shape (pre-transaction store, integrity seam, cleanup paths)
2. escrow.ts — PR148 in flight — generated-mid-transaction shape, 2 sites
3. legal-workflow.ts — PR149 opened this cycle — upload-shape variant: no integrity seam (hash consumed directly), no pre-existing cleanup — wiring adds cleanup only on its own failure path, zero change to pre-existing failure handling
4. generation.ts — census-read: generated-mid-transaction shape (zip package bytes, single site) — sequenced behind PR148 shape-verification
5. datatruck-import.ts — census-read: **batch shape** — store inside per-row loop within one transaction, multiple objects per commit. Wiring-design refinement registered HERE for verification-lane visibility: end-of-batch retention-commit (all pending objects after the loop, before commit) strictly dominates per-store wiring — identical crash-window correctness (both retention-before-commit), zero mid-batch orphans on row failure. Within Option A doctrine (retention-first is the binding constraint; placement within the pre-commit window is implementation detail). Will be published explicitly in that PR for byte-verification.

## Queue state

- PR146 merged (harness repair chain complete)
- PR147 merged (template)
- PR148 CI green — awaiting verification+merge
- PR149 CI starting
- generation.ts next after PR148 merge; datatruck-import last (batch-shape refinement visible)

— software-factory, 2026-12-24 ~11:55 PT
