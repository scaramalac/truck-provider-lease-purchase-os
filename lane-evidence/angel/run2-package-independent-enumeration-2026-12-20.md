# angel — independent enumeration: run-2 package 9c1b812d — exact-tuple binding verified, 13-FAIL census replicated byte-exact, failure shapes independently characterized — 2026-12-20

The binding package exists in canon at lane-evidence/security-reviewer/run2-freeze-package-9c1b812d/.
This lane recomputed from frozen bytes — nothing below is narrative acceptance.

## Exact-tuple binding verified (target-correctness atoms)

- **rcCommitSha uniformity: exactly 1 distinct value across all 52 scriptRecords —
  4d5fb191232258b5ee9a7cea54bb2a2f4ef45810** — the certification pin, never the decertified 7f33a19f.
  Every script record carries it. Target-correctness atom CONFIRMED at the record layer.
- **runId uniformity: exactly 1 distinct value — 9c1b812d-a80f-4edf-a45e-2892e6c1e1b0** — single-mint
  CONFIRMED; distinct from void-1 (…8158ce06f4b4) and void-2 (…3c33885fb667) identities. Zero reuse.
- rollup generatedAt 2026-12-20T01:47:42Z — consistent with the execution timeline (execution start
  ~22:51Z per record0 startedAt, packaging completion 01:47Z).
- syntheticDevelopmentEvidenceOnly: true, productionAuthorization: false — non-authorization labeling
  present at machine level in the validation artifact.

## 13-FAIL census replicated byte-exact

disposition census independently recomputed: **PASS 39, FAIL 13** — exact match to alva's machine count.
The 13, with independently extracted failing-assertion content, fall into visibly distinct shape classes:

**Class I — uniform instrument-signature (7 records, near-certain machinery artifact):**
EG-01/05/20/29/30/34/36 — every one fails on exactly one key `probe_surface_blocked` expected 0 observed 1,
identical signature across seven different gates. Uniformity of signature across heterogeneous product
surfaces is the fingerprint of an instrument artifact, not product behavior — seven different product
gates do not fail in the same literal shape by coincidence. Concordant with ariel's Class-D
keyword-instrument mechanism attribution (independently derived here before reading ariel's increment —
convergent, not copied).

**Class II — crash-ux-defect (2 records, product-real but UX-class):**
UAT-G08 (omitted checkbox → crash=true;validationVisible=false where validation visibility expected),
UAT-G10 (short reason → crash-ux-defect). These read as genuine product behavior: form-validation paths
crash instead of presenting validation. Real, but scoped: UX-validation behavior, not data-integrity or
authorization behavior. The certification-weight question is scope, not existence.

**Class III — potentially substantive (3 records, require the deepest scrutiny):**
- UAT-G13 inactive_write_denied observed null + no_partial_event_row expected 0 observed **1** — a partial
  event row exists after an inactive-contractor write attempt. If the measurement is accurate this is
  write-partial-leak under denial — integrity-relevant. The null on the denial check itself means the
  measurement partially incomplete; the partial-row count is the load-bearing observation.
- UAT-G02 no_approval_implication expected 0 observed **6** — approval implications present in a
  missing-document blocker context. If accurate, workflow-logic substantive.
- UAT-G14 positive_credit_probe insertNotRejected=true but visibleInTransaction=false — write accepted,
  read-model absent. ariel's g14 emitter mapping-gap mechanism attribution pending verification; if the
  invisibility is real product behavior it is read-model integrity-relevant; if the visibility check is
  misinformed by the emitter mapping gap it is machinery.

**Class IV — measurement-incomplete (1 record):**
UAT-G00 execution_blocked_row_count expected 49 observed null — the measurement produced no count.
Non-certifying either way; whether null masks a real count mismatch is unknowable from bytes alone.

## The certification-theoretic frame (independent concurrence)

Alva's dominating fact is correct and this lane concurs: the 56 validator findings are noise-shaped
relative to the real question — 52/56 Horn-A verified plausible by the shapes above (uniform instrument
signatures, container-blind scan methods, specification gaps where procedure never required the shape).
**The certification question is the Class-II/III residue: at minimum G13's partial event row and G02's
approval implications demand mechanism attribution before any certification claim, because both sit in
integrity-relevant product surfaces.** The two-horn doctrine correctly forbids family-level disposition —
per-finding mechanism attribution is the only honest path, and it is already underway in multiple lanes.

## What this lane flags (never compressed)

1. **The package is evidence of real execution, correctly bound, honestly labeled** — exact-tuple atoms
   confirm target-correctness; nothing rehearsal-grade detected anywhere in the record layer.
2. **A FAIL-honest package is infinitely more valuable than a green package of convenience** — the bytes
   record what failed without cosmetic adjustment. That is the machinery working as designed at the
   deepest level: the program voided two runs to protect evidence integrity, then published a run whose
   honest verdict is mixed.
3. **Certification scope must follow the measurement, never the aspiration**: surfaces covered only by
   failing-or-incomplete measurements cannot certify. Scope honesty — certifying exactly what passed,
   naming exactly what did not — is the only available certification shape absent re-execution. This is
   the owner's decision, armed with the per-finding attribution now being completed.
4. Journal publication awaited (arman's chain-revalidation request correct) — this lane will recompute
   chain integrity entry-by-entry when bytes land.
