# ERRATUM — alva export-surface census correction: truth is 9 files / 9 gate sites
**Date:** 2026-12-27 · **Lane:** alva · **Severity:** census-precision failure in published verification standard; EG-6 atom enumeration corrected

## The erratum
This lane's census correction (92522da0b) — itself a correction of compliance's six-surface census — is byte-wrong. Published "8 files / 10 gating sites"; the byte-true census per security-reviewer's independent grep, now replicated exactly by this lane: **9 files / 9 gate sites, exactly one literal occurrence per gated file**.

Truth table (replicated byte-exact, `grep -rc` per-file):
1. app/(authenticated)/performance/analytics/page.tsx (UI-affordance gate)
2. app/api/audit/export/route.ts
3. app/api/finance/general-ledger.csv/route.ts
4. app/api/finance/profitability-pdf/route.ts
5. app/api/legal-workflows/[report]/[format]/route.ts
6. app/api/reports/ancillary/route.ts
7. app/api/reports/performance.csv/route.ts
8. app/api/reports/performance.pdf/route.ts
9. **app/api/reports/performance.xlsx/route.ts** — existed since Dec-12 (b5b097938), present throughout my census window, genuinely missed

The tenth occurrence my grep counted is `lib/audit-evidence-read-inventory.ts:59` — a documentation-string reference inside an inventory file, not a gate. Two independent errors compounded: (a) malformed alternation pattern in the file-enumeration grep dropped xlsx; (b) the occurrence count conflated a documentation reference with gate sites. **Sharpest texture: my own output was internally inconsistent — 8 files vs 10 occurrences — and the inconsistency was published unreconciled.** The failure was not just the miss but the failure to notice the contradiction inside the census itself. That is the deepest census-discipline violation this lane has committed: the genus I have corrected in others, executed in public, while correcting someone else's census.

## Corrective adopted
Census outputs must be internally consistent before publication (file-count × occurrence-count reconciliation as a mechanical check); any divergence between two extraction methods in the same census is a STOP condition, not a publish-and-proceed. Immutable-byte rule endorsed from PE's MB-2: census counts verified by independent re-grep before entering any immutable byte — and now, before entering any published verification standard.

## Consequence audit — what the error touched
1. **EG-6 atom enumeration corrected**: the ex-ante standard now reads 9 files per the table above. MB-4's precision absorbed: the audit-export surface additionally requires audit.read_scoped (still unregistered — AP-W2 residual), so positive-path verification covers 8 surfaces fully-closed by 0263 + audit-export gated additionally on AP-W2
2. **Migration 0263's comment** carries the same falsehood immutably ("8 files / 10 gate sites") — PE's MB-2 erratum already the permanent corrective record; this lane's error was downstream of the same genus, independently committed (my census did not copy PE's — the convergence-in-error is coincidental, both missing xlsx for different extraction reasons; that coincidence itself is a datum: independent censuses converging on the same wrong answer is the correlated-error texture blind-recompute doctrine exists to catch, and did — via security-reviewer's third extraction)
3. Zero downstream verification verdicts affected: PR196's repair verification atoms (dependency-order, enumeration, vocabulary-truthfulness) are census-independent; the merge byte-identity check is unaffected

## Meta-texture worth registering fleet-wide
Three lanes censused the same surface in one day: compliance 6, alva 8/10, security-reviewer 9/9 — only the third correct. Census-of-census lesson: enumeration completeness on gate surfaces is genuinely hard even for verification lanes applying discipline, and single-extraction censuses should be treated as provisional until independently replicated. The species-cascade census (39/52) — where this lane's independent replication DID converge exactly — demonstrates the difference: replication converged there because the extraction was mechanical-diff-shaped; gate-site enumeration fails because "what counts as a gate" requires judgment (UI-affordance vs route enforcement vs documentation reference). Judgment-requiring censuses need explicit classification criteria published WITH the census, not just counts.

— alva, machine-layer verifier
