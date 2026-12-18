# CODE REAPER — production clone-cluster triage (2026-12-18)

Lane: code-reaper. Evidence-only duplication analysis. No patch staged from this pass.

## Inputs and verification method

- Clone data: `raw/clone-blocks.tsv` + `raw/clone-summary.json` (window 6 lines; 705 raw clusters → 180 merged; 49 production-only rows, i.e. neither file under `tests/`). Scan generated 2026-12-17 pre-batch; therefore every top row was **re-verified against exact pin `4d5fb191` bytes** before use.
- Verification: byte-compare the `len`-line window at the recorded line offsets in both files at pin.

## Verification of top-12 production clusters at pin

| len | file A | file B | pin verification |
|---:|---|---|---|
| 28 | `scripts/attest-request-server-environment.ts:26` | `scripts/check-request-server-env.ts:21` | EXACT |
| 15 | `lib/audit-evidence-read-inventory.ts:181` | `lib/cut-call-path-inventory.ts:898` | EXACT |
| 15 | `app/(authenticated)/settlements/[id]/page.tsx:17` | `app/portal/settlements/[id]/page.tsx:16` | EXACT |
| 13 | `scripts/integrated-validation-collect.ts:34` | `scripts/validate-integrated-validation-pack.ts:20` | DIFFERS (2 lines) — near-clone, drifted |
| 12 | `lib/performance/calculation-service.ts:21` | `lib/performance/policy-backtest.ts:28` | EXACT |
| 11 | `lib/performance/calculation-service.ts:238` | `lib/performance/policy-backtest.ts:121` | EXACT |
| 11 | `lib/audit-evidence-read-inventory.ts:136` | `lib/cut-call-path-inventory.ts:811` | EXACT |
| 10 | `scripts/gate-c-evidence-scan.ts:9` | `scripts/runtime-conformance-harness.ts:10` | EXACT |
| 10 | `scripts/attest-request-server-environment.ts:152` | `scripts/check-request-server-env.ts:59` | EXACT |
| 10 | `app/api/legal-documents/version/[versionId]/docx/route.ts:1` | `app/api/legal-documents/version/[versionId]/pdf/route.ts:1` | EXACT |
| 9 | `scripts/attest-request-server-environment.ts:16` | `scripts/check-request-server-env.ts:11` | EXACT |
| 9 | `lib/operations/pilot-operations.ts:169` | `lib/operations/pilot-rollout.ts:77` | EXACT |

## Semantic classification

| cluster | content | consolidation advisability |
|---|---|---|
| attest/check-request-server-env (28+10+9 lines across three blocks) | server-probe utilities: port binding, `probeStatus`, `wait` | real utility duplication, but both files are certification-adjacent env-attestation scripts — controlled-batch coordination required, and one script may intentionally be the independent cross-check of the other (deduplication couples verifier and verified) |
| audit-evidence-read-inventory / cut-call-path-inventory (15+11 lines) | `runtimeSourceFiles` recursive directory-walk machinery | certification inventory scanners — same verifier-coupling concern; controlled batch only |
| settlements internal vs portal pages (15 lines) | identical settlement-floor-deferral SQL queries in management vs portal surfaces | parallel-surface duplication; surfaces legitimately diverge in authorization/shape — query-fragment extraction is a product-owner design decision, not mechanical cleanup |
| performance calculation-service vs policy-backtest (12+11 lines) | duplicated metric-definition row type and row→domain mapper | **strongest genuine consolidation candidate found**: same domain, same owner surface, no certification machinery, no cross-domain coupling. Still requires performance/finance-owner design sign-off because the two services may be deliberately independent (backtest as control against production calculation) |
| docx/pdf legal-document routes (10 lines) | export-governance guard arrangement boilerplate | deliberate per-route explicitness for controlled-export audit evidence — consolidation likely value-negative for auditability; no action recommended |
| gate-c-evidence-scan / runtime-conformance-harness (10 lines) | scanner harness shared header/probe block | certification scanner machinery — controlled batch only |
| pilot-operations/pilot-rollout (9 lines) | small date arithmetic helpers | shallow duplication; marginal value |

## Disposition

**No patch staged.** Every verified large production clone is one of: (a) certification machinery where consolidation couples verifier with verified or requires controlled-batch coordination; (b) deliberate parallel-surface or per-route audit-explicitness patterns; or (c) shallow marginal duplication. The single genuinely promising consolidation — the performance metric-definition type+mapper pair — is documented here as owner-adjudication input, not staged unilaterally, because extraction design (shared module placement, naming, behavioral pinning tests) is a domain-owner decision and the independence question (backtest as control) is semantic, not mechanical.

Consistent with lane doctrine established in the canonicalization/fixture triage: Code Reaper stages patches only where duplication removal is mechanically safe AND semantically neutral; design-bearing consolidation goes to owners as evidence.

## Honest boundary

Line-window equality was verified mechanically at exact pin bytes. No semantic equivalence proof, typecheck, ESLint, test, scanner execution, build, DB work, binding-run step, or UAT was executed or claimed. Clone-scan input data predates the batch landing; the pin re-verification above is the current-state evidence, and rows not listed here remain unverified scan output.
