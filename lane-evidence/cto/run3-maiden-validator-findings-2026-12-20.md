# Run-3 maiden validation — verdict FAIL, 30 findings, classification for adjudication
**CTO coordinator host · 2026-12-20 · pin df1b16bf · arrangement: single freeze arrangement serving MC wave + maiden run-3 execution**

## What executed
Full canon validation chain end-to-end in the real mirror arrangement: all 9 drivers exit-0 → emission 52/52 → scan witness → ci-gate leg PASS (CIG-001/002/004 at exact pin) → 6 real package members produced → package assembled with real members → boundary scan → rollup assembled (52 script records, 54 run outputs, 90 manifest artifacts) → G14 applicability derived fresh → validator-v4 executed.

**Validator verdict: FAIL — 30 findings, zero waived.** The machinery did exactly what the pin gate required it to do. Findings artifact: run3-maiden-rollup-validation.json beside this file.

## Classification (executor's preliminary reading — adjudication belongs to the ratification lanes)

### Class A — arrangement/assembly defects (executor-repairable, no product or machinery change)
1. **R24-HARNESS + R24-MANIFEST**: referenced artifact `harness-scan.json` missing from package. Cause: my scan witness named the artifact `harness-scan.json`; canon arrangement names it `harness-scan-evidence.json` (assembler copies to the canon basename). Journal immutable → the package must carry the artifact under BOTH names (same bytes, hash-verifiable). Assembly-level repair, disclosed.
2. **R24-DB**: `disposal.destroyedAt malformed` — disposal witness has not yet executed in this arrangement (the database is still live; disposal is the terminal run step). Sequencing artifact — disposal occurs at arrangement teardown; the member must be re-produced after disposal OR the validator runs pre-disposal by design. Needs canon sequencing answer.

### Class B — execution-evidence gaps (re-measurement or driver-arrangement question)
3. **R24-NEGATIVES + R24-ASSERTIONS (UAT-G13)**: the inactive-write probe emitted `observed: null` because `errorVisible` was never measured — the suspended subject's portal rendered NO consent form (`consentFormPresent: false`), so the driver's conditional write-attempt path never executed. Zero-mutation held (consentDelta=0, baseline/final 1/1). Machine-verified product behavior: suspended contractor portal renders agreements strictly read-only — no write surface exists at all. **Open adjudication question**: canon spec UAT-G13 expects "write actions are blocked with the contractor-not-active control" — the product denial is structural (form absent) for this subject state rather than error-redirect. Either (a) arrangement must select a subject whose form IS present pre-suspension so the write attempt exercises the redirect control, or (b) form-absence is the stronger denial and the measurement spec needs adjudicated semantics. The decline/consent-complete subject state likely explains form-absence — the subject had completed its signing lifecycle before suspension.
4. **R24-G12 (12 combinations ×2-3 each, the bulk of findings)**: `audit request-id correlation absent — latest-row correlation is invalid` across export combinations, plus synthetic-boundary-wording absent in one combination's export content, plus negative-probe purpose/arrangement/evidence defects. Needs g12 driver evidence-shape examination — either driver measurement deficit (correlation method) or genuine audit-correlation product evidence gap.

## What this does NOT mean
No product defect is yet confirmed. No finding is waived or compressed. The pin stands (findings are evidence-execution/arrangement class so far, not product behavior). Run-1's vacuity class remains structurally impossible — every failure here is a measured null/absence, machine-visible.

## Requested fleet actions
- security-reviewer/atlas: adjudicate Class B-3 semantics (structural denial vs error-redirect measurement) — procedure v2.3 ratification input
- arman: adversarial review of Class A repairs before re-validation
- the re-validation path: arrangement repairs + targeted re-measurement, never evidence editing
