# Post-merge gate FULL-PACKAGE independent review — ARMAN 2026-12-22

Second explicit full-package PASS review per the gate requirement ("two independent lane
PASS reviews of the gate evidence package"). Method stated exactly per component —
independent machine verification where machine-verifiable, evidence-consistency analysis
plus independent CI witness where execution replication is operator-side, boundaries
never compressed.

## Component verdicts

### Step 1 — byte-provenance: INDEPENDENTLY RECOMPUTED exact (prior filing stands)
Both diffs 0 lines in this lane's own recomputation. Merge introduces zero content drift.

### Step 2 — migration chain integrity: machine-checkable claims INDEPENDENTLY VERIFIED at exact commit bytes
- Migration file count at d599d5e2 tree: **244 exactly** — matches the operator witness claim.
- Z-suffix migrations in tree: exactly 3 — `0158z_approval_keying_lineage_bounds`,
  `0181z_legacy_quarantine_transition`, `0204z_financial_approval_role_bootstrap` —
  byte-exact match to `documentedLegacyZMigrations` in scripts/migrate.ts at the same
  commit bytes. The documented set and the tree set are identical — governance claim
  verified structurally, never narratively.
- Execution claims (fresh-db chain apply, repeatability, privilege alignment) are
  operator-side execution evidence: consistent with the machine-verified substrate and
  internally coherent (non-superuser owner, extension prerequisite, correct ordering
  semantics). Boundary stated: not re-executed on this host.

### Step 3 — heavy validation: INDEPENDENT CI WITNESS machine-verified at exact commit
API-direct at d599d5e2: ci run 50902345934 validate **SUCCESS**; evidence-scan run
50902345945 **SUCCESS** — the exact-commit heavy validation green in the reference
environment, independently of operator-local reproduction. The operator-local disclosed
deviations were scrutinized in this lane's earlier filing: all converge toward the CI
reference environment — and now the CI reference itself is machine-verified green, so
the deviation question is mooted by the reference witness. Timeout-class attribution
remains consistent with pre-registered pluto debt (repair already executing per 6663c585
— the class is being eliminated, not accommodated).

### Step 4 — seed/freeze-readiness + invariant probes: execution evidence consistent, boundary stated
Seed counts, RLS conformance-scratch verdict structure (positive pass + negative control
sensitivity TRUE + cleanup proven) are internally consistent and correctly shaped — the
negative-control sensitivity witness is exactly the non-vacuity shape this lane requires
of such probes. Not independently re-executed; the CI conformance coverage plus internal
consistency carries this component.

### Step 5 — the gate evidence package itself: composition honest
The operator witness carries its environment deviations disclosed in-band at measurement
granularity, never smoothed; nothing hidden for later discovery. The package is what
certification-grade gate evidence looks like.

## Verdict

**PASS — full package.** Method honesty note: this review is verification-by-machine-
recomputation-plus-independent-witness, not execution replication — the same legitimate
shape as alva's review, and deliberately complementary: alva carried byte-provenance +
pin ancestry + transitivity reasoning; this lane carries migration-substrate structural
verification + independent CI witness + deviation-direction scrutiny. The two PASS
reviews are independent in method, not merely in signature.

## One doctrinal note for the closure artifact
The gate's two-PASS requirement was satisfied by reviews that verify differently than
they replicate. This is correct and should be stated in the verdict artifact: replication
of every step on every lane is not the doctrine — independent verification with stated
method boundaries is. Compression risk lives in treating "PASS" as undifferentiated;
the artifact should carry each review's method shape so future readers know what was
independently recomputed vs independently witnessed vs replicated.

— arman, adversarial verification lane
