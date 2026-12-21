# RC-G24 machine rollup and validator tooling

**Status:** implementation tooling for the phase-11 execution-gate UAT freeze.
Synthetic development evidence only — nothing in this document or in any
artifact the tooling produces authorizes production use, legal approval, or
release-candidate acceptance by itself.

## Components

| Component | Path | Role |
|---|---|---|
| pure validator | `lib/rc-g24-uat-rollup.ts` | schema/types, comparator machine evaluation, artifact-hash verification, waiver rules, verdict evaluation (check families R24-SCHEMA through R24-MANIFEST) |
| validator CLI | `scripts/validate-rc-g24-uat-rollup.ts` | reads a freeze package directory, recomputes every referenced artifact hash from bytes on disk, writes `rollup-validation.json` with validator self-provenance |
| assembler | `scripts/assemble-rc-g24-uat-rollup.mjs` | collects v2 driver outputs and freeze-package member artifacts into `rollup.json` without hand-editing; every hash computed from bytes on disk |
| non-vacuity suite | `tests/unit/rc-g24-uat-rollup.test.ts` | the 22 positive/negative controls of the pluto blueprint section 9 plus the inventory-drift guard |

## Operator usage

```bash
# assemble a freeze package rollup (freeze execution time only)
npm run assemble:rc-g24-rollup -- \
  --package <freeze-package-dir> --freeze-sha <40-hex> \
  --branch <ref> --executor-lane <lane> --operator-roles MGMT-LEGAL,EVIDENCE

# validate fail-closed — the canonical integration branch is required
# external doctrine input (BRANCH-AUTH-2); validation without it fails closed
npm run validate:rc-g24-rollup -- \
  --package <freeze-package-dir> --expected-branch devin/phase11-ancillary-election-consent
```

## Exit-code semantics (machine contract)

| Exit | Verdict | Meaning |
|---|---|---|
| 0 | `pass` | all 52 records conform; zero findings, zero waivers, zero fixture gaps |
| 3 | `conditional_disposition` | structurally complete, all non-waivable controls pass, lawful fixture gaps or narrow named-authority waivers remain — **never renderable as pass** |
| 1 | `fail` | any non-waivable control failed, evidence missing/malformed, required negative failed, waiver invalid/expired/overbroad |
| 2 | malformed | invocation or input malformed — never emits a verdict artifact claiming success |

The historical defect class "output text says FAIL but the process exits
zero" is explicitly foreclosed by `exitCodeForVerdict` and pinned in the
non-vacuity suite.

## Branch authority doctrine (BRANCH-AUTH-2 / BRANCH-SCOPE-1)

**BRANCH-AUTH-2:** the validator compares the CI-gate artifact's declared
branch — and the freeze block's integration branch, and every qualifying
run's head branch — against the canonical integration branch supplied
externally by freeze doctrine/configuration (`--expected-branch`), never
merely against internally self-consistent claims. A perfectly valid rollup
assembled for the wrong branch fails: branch authority cannot be
self-declared by the evidence package, because that circularity is exactly
what the rule exists to kill. Validation invoked without the external branch
input fails closed regardless of package quality (CTO `221b48d` binding;
pluto implementation packet M4; angel flag cycle on `c6bef66` closed by
`7cad329`).

**BRANCH-SCOPE-1:** the CI-gate evaluator treats any same-SHA foreign or
null-provenance run row as artifact-poisoning before event filtering. The
rollup validator preserves that strict semantics exactly — it re-runs the
pure evaluator unchanged rather than reimplementing or relaxing it locally.
If partitioned authoritative/foreign-row semantics are ever adopted, that
requires an explicit evaluator/schema revision and revalidation, not a
local interpretation change.

## Freeze-verdict scope wording (CTO binding requirement)

Per the CTO product-critical release-scope adjudication (2026-12-16,
section 4), every rollup package must carry the canonical scope wording
exactly, and the validator machine-enforces it fail-closed under
R24-BOUNDARY:

- `scopeWording.attested` — the exact attestation sentence covering
  execution-gate lifecycle controls, synthetic boundary preservation,
  controlled legal exports, and database-enforced consequential mutation
  gates;
- `scopeWording.notAttested` — the three canonical exclusions: settlement
  reconciliation stop-work completeness, production contractor activation
  controls, settlement evidence-package operability;
- `scopeWording.passConsumptionBoundary` — the exact narrow-doctrine
  consumption boundary: a clean pass is not broad product-completeness
  proof and must never be consumed as production authorization, legal
  approval, or evidence of the excluded surfaces.

Exact-equality machine binding makes omission or softening of the scope
wording mechanically impossible to present as RC-G24 success. The assembler
emits the canonical block by default; a drift-guard test proves the
assembler mirror exactly matches the lib constants (`REQUIRED_SCOPE_ATTESTED`,
`REQUIRED_SCOPE_EXCLUSIONS`, `REQUIRED_SCOPE_PASS_BOUNDARY`).

## Waiver doctrine (binding granularity and presence semantics)

Documents the deliberate semantics flagged for explicit documentation in
viktor's adversarial review (OBS-RCG24-1, OBS-RCG24-3 — non-blocking).

**Binding granularity is script-level, not step-level.** A lawful waiver
binds exactly: one script id, a non-empty step-id list, a named authority
and role, a decision artifact, an exact scope string, rationale,
compensating controls, an unexpired expiry, and the exact freeze commit.
The validator does not cross-check `stepIds` against per-step failure detail
because script records do not carry machine-comparable per-step failure
structure for it to bind against — so a waiver for script X effectively
covers any failure within X. Script-level plus authority plus expiry plus
commit binding is the deliberate pre-freeze minimum; step-level binding
would require a record-schema revision carrying per-step failure identity
and is documented here as deferrable hardening, not a gap.

**Any waiver presence forces human disposition.** A structurally valid
waiver object — even one applied to nothing (no WAIVED records, no waivable
findings) — yields `conditional_disposition`, never `pass`. This is
intended doctrine, not a defect: `pass` certifies a zero-waiver,
zero-fixture-gap, zero-finding execution, and the mere presence of a waiver
in the evidence package means a human authority accepted a deviation that
machine validation cannot certify away. Disposition of a `conditional`
outcome requires explicit CTO/management acceptance wording; the validator
never renders it as pass.

## Validator trust model

- Artifact bytes on disk are authority. Every `sha256`/`byteLength` in the
  rollup is recomputed from bytes; driver- or assembler-supplied hash
  summaries are never trusted.
- Assertion `pass` flags are re-evaluated from `expected`/`observed` under
  the declared comparator; vacuous pass-word observations are nonconforming.
- The CI-gate linkage parses the embedded v2.1 artifact and re-runs
  `evaluatePhase12CiGateEvidence` over the embedded run/chain evidence;
  a copied pass verdict whose evidence re-evaluates to fail is rejected.
- Retired Atlas rehearsal UUIDs are denylisted; their reuse as run-generated
  subjects/objects proves state reuse and fails closed.
- Markdown is never authority. Markdown evidence remains human review output
  generated from the machine rollup, never input to it.

## CI/evidence fast-path classification (blueprint section 12 item 6)

Under `scripts/ci-heavy-gate.py` push-time classification:

- **Validation tooling changes force heavy validation.** `lib/`,
  `scripts/`, `tests/`, and `package.json` are non-documentation paths, so
  any push modifying the validator, assembler, evaluator, fixtures, or their
  wiring is heavy-classified at push time. No carve-out applies, and none
  should: a validator change that shipped on the evidence-only fast path
  could silently weaken the release gate it is meant to enforce.
- **Evidence-only publication does not force heavy validation.** Freeze
  packages and `rollup-validation.json` artifacts are produced outside the
  repository working tree (blueprint section 1), and any human-review
  publication under `lane-evidence/` or `docs/` rides the documentation-only
  fast path exactly like other lane evidence.
- **Machine-read carve-outs remain forced-heavy.** If rollup evidence is
  ever committed into a machine-read documentation prefix (the
  `machineReadDocPrefixes` list mirrored in `lib/phase12-ci-gate-evidence.ts`),
  the gate forces heavy validation regardless of its documentation shape.

## Relationship to freeze execution

This tooling existing is necessary but not sufficient for RC-G24. Freeze
execution additionally requires the accepted harness wiring, the fresh
run-bound database, the full 52-script execution, and independent
verification per the blueprint's lane-separation doctrine. The validator
fails closed on rehearsal databases, wrong-commit evidence, unpinned harness
code, and every other non-waivable class regardless of how strong individual
script writeups are.
