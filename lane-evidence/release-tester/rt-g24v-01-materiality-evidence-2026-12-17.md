# Release Tester — RT-G24V-01 materiality evidence: G14 applicability derivation (2026-12-17)

Input to the CTO decision framed by alva (`rt-g24v-01-escalation-decision-framing-2026-12-17.md`).
Alva's stated prerequisite: "whether any of the 52 binding-run scripts are G14-applicable determines
materiality — a machine-checkable fact someone must produce either way." Produced here.

## Machine derivation (artifact: `g14-applicability-derivation.json`, hash-bound to eg-meta canon)

Method: substring match of the seven `G14_CROSS_REFERENCE_EFFECTS` classes
(`lib/rc-g24-uat-rollup.ts:318`) against per-script effect strings in the atlas harness canon
`eg-meta.json` (37 EG scripts, canon sha256 recorded in the artifact).

## Result — MATERIAL: 6/37 EG scripts are G14-applicable

`EG-01` (contract_execution), `EG-02` (contract_execution), `EG-04` (contract_execution),
`EG-15` (contract_execution), `EG-16` (settlement_deduction), `EG-33` (title_transfer).

**Consequence for the decision framing: Option B's only defensible escape — zero applicable scripts
making the dead control vacuous for this run — is foreclosed.** Six money-path/consequential-mutation
scripts (four contract executions, a settlement deduction authorization, the title transfer) require
the g14_cross_reference assertion, and the production CLI path never enforces it. Under Option B the
certificate would carry a live machinery caveat over exactly the script classes the control exists
to protect. This strengthens alva's Option A (exempt repair pre-pin) or an explicit CTO-ruled caveat
with eyes open.

## Derivation ambiguity is itself evidence (canon repair input)

- EG-07/08/10/11 equipment delivery/activation effects do not substring-match
  `equipment_assignment_activation` — plausible false negatives.
- EG-17/18/19 reserve deduction authorizations do not substring-match `settlement_deduction` —
  plausible false negatives on money-path classes.
- EG-21/23 ancillary service activation does not substring-match `ancillary_authorization` —
  plausible false negative.
- The eg-meta effect strings are prose concatenations, not machine-declared effect classes. The
  Option-A repair shape should introduce exact per-script effect-class declarations (machine canon),
  from which applicability derives exactly rather than heuristically — consistent with alva's
  external-immutable-applicability-input recommendation (A4 de-coupling doctrine).

## Recommended repair shape input (if CTO rules Option A)

1. Machine-readable per-script effect-class canon (amendment or companion to eg-meta.json) —
   hash-bound external applicability input, consistent with the trust-pin pattern already proven in
   the integrated-validation collector.
2. Production CLI loads the applicability input and fails closed when it is absent/stale/mismatched —
   the injection becomes non-optional, closing the dead-control defect by construction.
3. Non-vacuous tests: production-path differential (P1a/P1b shape) proving missing g14_cross_reference
   now fails in the real CLI path, not only under test injection.
4. Machine-readable disposition (resolution/authority/hash-bound artifact) consumed by the
   integrated-validation gate knownDefects check — this lane wires it once the repair lands.

## Verification

Derivation artifact recomputed independently in this session; per-script table published in the JSON
for reviewer spot-check. No product code touched. No defects fixed — report for routing per lane doctrine.
