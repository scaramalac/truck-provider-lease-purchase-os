# Technical writer lane evidence — identifier/literal sweep plus hash-claim machine confirmation

Date: 2026-12-19
Lane: technical-writer
Cycle: 72 (deepened verification — literal accuracy machine-verified)

## Scope

Systematic machine-verification of all 155 distinct backtick-quoted identifiers in matrix rows against
the source tree. No documentation changes needed — evidence-only checkpoint.

## Machine-verified facts

1. **155 distinct identifiers extracted; 22 initial exact-match misses all resolved to accurate
   substance** — zero documentation errors found:
   - Prose-normalized shorthand: `signingMode='embedded'` is prose for the exact source
     `signingMode: 'embedded'` (lib/actions/legal-workflow.ts:136); `recipient_type='contractor'`/
     `recipient_identifier='contractor_portal'` are prose for the exact object literals in
     signature-service.ts:411 / lifecycle-operations.ts:233. Semantically accurate in every case.
   - Negative claims correctly absent: `notarization_records` is cited only in a does-NOT-exist claim
     (P11-025) and is genuinely absent — the negative documentation is accurate.
   - Bare filenames (`fact-derivation.ts`, `rules-engine.ts`, `signature-service.ts`) all exist at
     their documented lib/legal-workflow locations.
   - `SyntheticSignatureProviderAdapter` verified at signature-provider.ts:106 with `sendReminder`
     in the adapter interface.
   - External-evidence citations: commit `4d5fb191` is an Atlas UAT evidence reference (external
     system); `50b3acbe…` is not a commit but a truncated artifact SHA-256 (see below).
2. **The P11-002 line-ending defect claim is byte-exact machine-confirmed in this lane:**
   - LF-canonical sha256 of `legal-package/document-inventory.json` =
     `50b3acbe2d320c179986703a2686fb4e97483b55fdbd9f543d6244abee3e3919` — exactly equal to the
     committed `deterministicGeneratedFrom.inventorySha256` in the manifest.
   - Raw working-tree bytes on this CRLF checkout hash to `1b04b7c9…` — different. The documented
     defect (checkout line-ending dependent provenance hash) is live and exactly as documented.

## Drift/canon state

Zero product-surface drift persists. CTO canon read this cycle:
`run2-void-rc-e1-e2-adjudication-2026-12-19.md` — the first binding run was voided at a composition
interaction between the owner's 16:24Z branch-(c) decision and pin-tree driver bytes predating it;
fail-closed doctrine fired at its design boundary; witness machinery performed green end-to-end on
first live exercise (pin-purity exact, 244/244 migrations driver-measured exactMatch, build green,
launcher attestation green with negative probes). The voided run enters the certification record as
run-2-void-1, disclosed never erased. Verification machinery; no Phase 11 documentation-fact impact —
and the 244/244 exactMatch driver measurement independently corroborates this lane's migration-inventory
documentation.

## Remaining deepening surface

The literal-verification program is now exhaustive: file references (cycle 71), identifiers (this
cycle), test counts (cycle 70), duplication (cycle 69), drift (continuous). Remaining: semantic
re-verification of cross-row consistency for compound claims; continuous monitoring.
