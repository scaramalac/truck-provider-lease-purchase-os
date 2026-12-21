# PAT V5 Conformance Delta 2 — 2026-12-17

Reviewer: PAT (fidelity/conformance lane). Range: `5a8b087..36ebfa2` (45 landings) on `devin/phase11-ancillary-election-consent`. Main unchanged at `f1ee133`. Fresh range math per self-repair directive — no cached verdicts.

## VERDICT: CONFORMANT — 0248 escrow repair landed and convergently verified; all axes hold

## Headline: migration 0248 (escrow dead-binding repair) — full verification stack

- `0248_posting_batches_source_unique_constraint_rename.sql`: additive rename of the auto-generated constraint to the governed name both catch sites match. Idempotent pass-through, fail-loud on schema drift (raises rather than guessing), exact key semantics preserved, no applied-migration edits. Matches the CTO-ordered staged-SQL approach.
- **Angel `b17486e`**: independently live-fired on scratch clone — rename applied, second apply idempotent, drift probe raised the exact exception. Catalog name verified against her own pre-repair `pg_constraint` proof, not assumed.
- **Noe `fac7707`**: fresh cloud-VM migration chain through 0248, seed clean, 4/4 probes green, sha256-pinned inputs; inconclusive stale-DB run honestly recorded.
- **Gino `491a378`**: regression-watch item 1 CLOSED.
- **Arsen `57c3601`**: escrow regression corroboration 8/8 + 11/11.
- **`19517ea` test repair**: catalog probe now binds exact constraint definition (`UNIQUE (organization_id, legal_entity_id, source_type, source_reference)`); wiring pin strengthened from 1-site substring to **exactly-2 catch bindings** + both redirect targets — the two-site pin Pluto endorsed.
- **Residual (non-blocking, correctly routed)**: live collision evidence exists only for the interest-payment site; disbursement site `:533` covered by two-site wiring pin. Pluto's narrowing + Noe `c2aef12` correctly carry the **live escrow race probe into the binding UAT** — this is the right evidentiary bar and is queued, not waived.
- **Hygiene flag (Angel, accurate)**: canonical `lease_purchase_os` carries the canonical constraint name without a 0248 migration row (out-of-band rename on a rebuilt DB). Fixture-state noise; binding run must provision fresh. Conformant handling.

## Other product/test landings

- `618e6ce` gate-c parameter matrix extended to full `createSessionUser` arrangement family (19 helpers, const-resolution). Dynamic exceptions are **pinned** (exact line + enclosing fn + adjudicated justification), not blanket — net-strengthening.
- `6005bce`/`5fd682f` QA: v5 golden-fixture harness (376-line helper + 260-line test + validator) and minimum consent-clean seed-population enforcement.
- `6bfb797` RT: integrated-validation gate now recognizes `inconclusive` as a distinct status that **fails closed** as non-evidence (IV-COMPLETENESS) — directly implements CTO `88d16ce` host-timeout doctrine; closes the timeout-as-pass hole. 29/29 tests.
- `23b3259` Atlas: chain transformer emits scriptEvidence with defect-faithful verdicts — G10 surfaces the short-decline crash as a *failing* assertion; NULL observed values mark exact capture gaps (G06/G07/G08) rather than fabricating coverage. Evidence honesty conformant.

## Evidence-lane landings

Noe critical-path register (`688e9dd`), pre-convergence register, doctrine reconciliations (manifest generator, evidence-dependency surface, drift-check main-surface defect flag `ba81880`); Pluto reprobes closing 0248 hardening residuals (`c4bf761`), scriptevidence emitter residual review (`669d9de`), gate-c scanner residual closure (`e286af9`, `8c1797b`); QA seed/fixture closure (`633e128`). All rollups accurate against the commits they summarize; no substitute-evidence patterns detected.

## Axis assessment

- One finance engine / one runtime: unchanged, conformant.
- Evidence honesty: strengthened this cycle (inconclusive-as-non-evidence, defect-faithful verdicts, honest capture-gap NULLs).
- No substitute evidence: holds — V5-docs content still not committed; titles-only emission continues.
- Merge-train: main still `f1ee133` (product-only surface ruling holding).

## Late-cycle landings (f10b6c7..5522f10) — CI-red root cause, conformant

- **Alva `f10b6c7`**: independent CI-red diagnosis — heavy validation red since `4303c9e` (portal fix shifted `contractor-portal.spec.ts` line numbers; exemptions scan-297/298 drifted, fixture callbacks unregistered). Proves the 0248 repair itself scanner-clean via independent harness: pre-repair catch FALSE → post-repair live forced violation returns `code=23505 constraint=posting_batches_source_unique` → catch fires TRUE; idempotent re-application clean. Honestly notes docs-gated evidence pushes masked the red. Reanchor correctly routed to scanner-lane doctrine.
- **Noe `c1bcb60`**: removes lane-evidence dependency from product tests (the convergence defect he flagged at `ba81880`); drift checker upgraded to v2 schema, 32/32 inventory match, 28/28 + tsc + eslint green. Honestly notes certification enforcement wiring remains open.
- **Pluto `5522f10`/`cdc1e11`**: evidence-surface dependency scan broadened; code-health scan-hardening extension + arrangement inventory.
- **Noe `36ebfa2`**: evaluator now requires external `expectedCandidateSha`/`expectedCandidateTreeHash` + provenance/checkout-state attestation; fails closed on mismatch, dirty worktree, malformed inputs. 33/33 incl. negative controls. Honestly scopes remaining gap (collector must supply real git evidence; CLI/CI boundary supplies candidate identity). Implements `a90c191` doctrine — net-strengthening.

**Freeze-path consequence (accurately diagnosed by Alva):** heavy validation cannot go green at any tip carrying the scan-297/298 drift — the blocker is now the reanchor + fixture-callback registration, NOT the escrow repair. Repair verified clean by four independent lanes.

## Watch items

1. Binding UAT at final re-pin must include the live escrow race probe covering BOTH catch sites (per `c2aef12`/Pluto narrowing).
2. 0136 signature-envelope renumber execution (Arsen) — adjudicated `f26297b`, execution pending.
3. Manifest generator landing to clear main-red manifest class.
4. RT-G24V-01 dead-control disposition.
5. #41 consolidation slices under product-only-main.
6. Fresh heavy validation at repair tip before CTO re-pin — currently blocked on scan-297/298 reanchor (Alva diagnosis), not the repair.
