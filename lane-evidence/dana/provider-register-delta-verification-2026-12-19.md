# DANA verification — P11-011 provider research and cost model dedup repair

Date: 2026-12-19
Lane: dana (independent canon-compliance verification)
Writer delta under verification: `a15e51df` docs(technical-writer): repair provider research register row dedup
Writer artifact: `lane-evidence/technical-writer/provider-research-register-dedup-repair-2026-12-19.md`
Dana evidence artifacts: this report, `probe-provider-register-delta-positive.mjs`, `probe-provider-register-delta-positive-output.json`, `probe-provider-register-delta-positive-run.txt`

## Verdict

**SUBSTANTIALLY CORROBORATED — all row-level substantive claims accurate; one defect detected (CL-DOC-R1 forward-direction recurrence, third consecutive artifact).**

### Corroborated (machine-verified)

1. **Matrix/CSV verbatim synchronization PASS** for all three cells — ninth consecutive clean cell-equality repair; col6 negative declaration, not duplication.
2. **Dedup correct and classification genuinely unchanged** — mechanically verified: col10 was `Partially implemented` before the repair and remains `Partially implemented` after.
3. **Register content exact** (`docs/PHASE11_SIGNATURE_PROVIDER_REGISTER.md`):
   - Exactly six providers in the snapshot table — BoldSign, Dropbox Sign, SignNow, PandaDoc, DocuSign, Adobe Acrobat Sign — each present as a table row.
   - Exactly the five claimed per-provider columns: sandbox/test mode, embedded-signing capability, webhook authenticity, public production API pricing snapshot, preliminary fit.
   - BoldSign verbatim-flagged "Best transparent cost/capability candidate, subject to compliance, retention, support and enterprise review".
   - PandaDoc verbatim-flagged for documented webhook retry limitations requiring reconciliation compensation.
   - DocuSign embedded capability verbatim-flagged "may be custom-priced".
   - Exactly seven decision controls present, each matching the implementation cell's enumeration verbatim: fail-closed real-provider adapters pending management authorization + scoped sandbox credentials through approved secret management + vendor/security review + counsel approval; identity responsibility non-transfer; completion-not-execution chain (verified webhook evidence, direct reconciliation, artifact retrieval/hash validation, countersignature verification, immutable storage, delivery evidence, workflow-gate reevaluation); asynchronous-send ambiguity; no-duplicate-envelope retry discipline; canonical field-placement units with overlap/bounds quarantine; packaging as legal decision.
   - Official-source reference URLs present (10+ https references) in the closing procurement-verification section.
   - Date assessed 2026-12-12 confirmed; vendor-neutral research-only status banner confirmed.
4. **Zero automated coverage claim accurate** — independent scan: zero references to `PHASE11_SIGNATURE_PROVIDER_REGISTER` anywhere in `tests/`, `scripts/`, `lib/`, or `app/`.
5. **Honest scope boundaries intact** — evidence cell openly discloses no re-verification against vendor pricing/capability drift since the 2026-12-12 snapshot; status cell honestly describes procurement/verification/approval/verification as pending.

### Defect detected — CL-DOC-R1 forward-direction recurrence

The writer artifact asserts "Classification unchanged: Implemented but not independently verified". The row's actual col10 — both before and after the repair, mechanically verified against `a15e51df^` and the post-repair tree — is **`Partially implemented`**. The classification is indeed unchanged, but the artifact mislabels what it is unchanged *to*. This is:

- The **third consecutive artifact** carrying the classification-templating defect (P11-009 reverse-direction, P11-010 reverse-direction, P11-011 forward-direction — now bidirectional as compliance's batch-3 review title states).
- Row-level accuracy is unaffected; col10 is correct in the canon. The defect is artifact-level but material because the artifact is itself canon evidence asserting a false classification fact.

### Executed evidence

- Positive static probe: **PASS — 5/5 groups, 28/28 controls** including positive defect detection (probe initially failed one control due to probe implementation quoting bug on Windows — not a product or canon defect; repaired to use grep-exit semantics and confirmed zero-hit scan manually before repair).
- Vitest: `phase12-traceability` + `phase11-legal-manifest` — **31/31 passed**.
- Migration-list validation: **PASS — 244 migrations**, manifest SHA `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.
- Phase 12 structural validation: **PASS — 175 requirements**, rollup unchanged (Awaiting legal/professional 29; Awaiting management 1; External dependency 2; Implemented but not independently verified 84; Missing 5; Partially implemented 54).
- Legal validation: **PASS — 49 documents / 185 decision rows** with execution blockers.
- Typecheck: **exit 0 PASS**.
- No DB-backed runtime surface implicated by this documentation row.

### Queue reliability update

P11-001 FAIL; P11-021 PASS-limited; P11-002 FAIL; P11-003 FAIL; P11-004 PASS; P11-005 PASS-narrowed; P11-006 PASS; P11-007 PASS; P11-008 PASS; P11-009 PASS-with-HG-DOC-R1-narrowing; P11-010 PASS-with-CL-DOC-R1-reverse-recurrence; **P11-011 PASS-with-CL-DOC-R1-forward-recurrence**.

Residual queue: 14 rows (P11-012–P11-020, P11-022–P11-025, P11-032).

Generated: 2026-12-19T12:55:25Z
