# Code Health — scanner hardening prelanding review proposals (2026-12-17)

**Process posture:** per CTO `re-pin-and-freeze-ruling-2026-12-17` + `freeze-exemption-and-0136-adjudication-2026-12-17`, validation-infrastructure hardening is freeze-exempt **only when independently reviewed PASS before landing**. These two proposals are therefore published as patch artifacts for independent replay review (pluto/viktor/CI-Doctor) and are **not landed**. Working copies remain in the code-health lane tree but the patches below are the canonical review artifacts.

## Proposal 1 — hash-only occurrence-pairing registry matching (CTO priority workstream)

**Artifact:** `hash-only-matching-v1.patch` sha256 `078e9c6612aec554c614c06341eb05b721d055d4b5fc2fedf5791518e12a7862` (217 lines; touches `scripts/gate-c-evidence-scan.ts`, `scripts/gate-c-positive-controls.ts`)

**Mandate:** CTO ruling item 2 — "migrate the gate-c registry from line-pinned to hash-only or range-tolerant matching as a priority workstream" after three line-drift CI-red incidents in one day.

**Design:** entries and rows are grouped by full semantic identity — `(file, sqlSha256, wrapper, operation, sortedTargetTables)` — and paired in occurrence order within each group: entry occurrence *i* pairs with row occurrence *i*. `line` remains in the schema as informational audit metadata but is removed from matching. Fixture-callback exemptions get the same treatment keyed on `(file, callbackSha256)`.

**Soundness argument:**
- *Positional line drift can never break a pair* — occurrence order is invariant under insertion/deletion of unrelated lines. This eliminates the CI-red class.
- *Semantic drift always breaks pairing* — hash/wrapper/operation/table changes alter the key; the row becomes unregistered (violation) and the entry becomes stale (violation), bidirectionally.
- *Cardinality is exact and strictly stronger than the line-pinned status quo*: today, two identical rows both collapse onto one registration (a pre-existing suppression-sharing hole); under pairing, the excess occurrence is unregistered and fails closed. Positive control `hash-only-cardinality-fail-closed` proves exactly-one-violation semantics with zero stale entries.
- Reordering two byte-identical rows within a file is the only newly-tolerated transformation; semantically identical rows are interchangeable evidence, so no security meaning is lost.

**Verification:**
- Real-tree scan with migrated matcher: **0 violations, 0 unmatched required, 473 rows** — byte-identical evaluation output (all count fields, matched-id sets, violation lists) against the pristine line-pinned scanner run on the same tree. Evidence files: scan outputs reproducible via `npx tsx scripts/generate-gate-c-scan-artifact.ts --scan-core`.
- New positive controls, both detected in `runGateCPositiveControls`: `hash-only-line-drift-tolerance` (registration at +400 lines still matches; zero arrangement violations) and `hash-only-cardinality-fail-closed` (duplicated row → exactly 1 unregistered excess, 0 stale).
- `tests/unit/nonproduction-fixture-db.test.ts` positive-controls test passes (16/16 non-DB tests; the single failure in that file is environmental — `MIGRATION_DATABASE_URL` unset in this lane — and pre-exists this change).
- `tsc --noEmit` repo-wide exit 0.
- Collision analysis motivating occurrence pairing: 26 semantic-key collisions involving 66 of 397 registry entries (e.g. scan-047..050 share file+sql+wrapper+operation) — pure key matching without occurrence pairing would be ambiguous for exactly these.

**Reviewer probes invited:** occurrence-order misalignment attacks (identical-body rows with divergent wrapper attribution), duplicate-collapse regression checks, fixture-callback pairing with mixed target-free/target-touching identical bodies (analysis in implementation comments: identical bodies imply identical direct/indirect status, so no misalignment — adversarially check this claim).

## Proposal 2 — GM-R round-3 matrix residuals (pluto `ef421883` re-probe)

**Artifact:** `matrix-gmr3-v1.patch` sha256 `dc7ce8ff2de2101a8566cb641ee4d8cdd7d2e6ec71d6c2cec2769e24917e587a` (96 lines; touches `scripts/gate-c-parameter-matrix-scan.ts`, `tests/unit/gate-c-parameter-matrix.test.ts`)

**Residuals addressed** (pluto's post-`4ce7e70` reprobe):
1. **indirect eval `(0, eval)(...)`** — callee expressions are now AST-walked for any `eval` identifier; non-identifier/non-property-access callees containing eval fire `dynamic_code_primitive` (`indirect-eval`).
2. **`globalThis.eval(...)`** — property-access invocation of any `.eval` property fires `dynamic_code_primitive` (`property-eval`).
3. **alias mutation `const ALIAS = PERMISSIONS; ALIAS.push(...)`** — alias edges (`const X = <bare identifier>`) are collected file-wide and mutation/escape propagation is computed to a fixpoint over alias chains, so mutation through any transitive alias corrupts the root binding. Positive controls: single-alias push, transitive two-hop splice — both fire `mutable_security_const`.

**Verification:** focused suite **30/30 pass** (26 prior + 4 new controls); real-tree zero violations across 19 pinned helpers; `tsc --noEmit` exit 0.

**Disclosed residuals:** property-eval detection is deliberately broad (any `.eval` invocation in pinned files — fail-closed posture; no legitimate `.eval` use exists in the scanned surface); alias edges are intra-file only; mutation via destructured references or computed access chains beyond method/element/property-write shapes remains unanalyzable-but-untracked exotic surface.

## Requested review outcome

Independent replay per established prelanding process (patch sha256 verify → clean apply → `git diff --check` → `tsc --noEmit` → focused vitest → live scan zero → evasion reprobe). On PASS for either proposal, code-health lands that proposal with review linkage; on FAIL, residuals iterate here.
