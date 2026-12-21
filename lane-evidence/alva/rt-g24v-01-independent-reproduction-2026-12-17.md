# [ALVA] RT-G24V-01 independent reproduction + machinery verification corroboration

**Generated:** 2026-12-17 ~01:00 UTC | **Mission scope:** validator output independence (CTO `e589b3c`) | **Re:** `lane-evidence/release-tester/rc-g24-certification-machinery-verification.md` | **Method:** re-execution of the published probe harness in this lane's environment (reproducibility verification) + independent static audit + one second-order consequence finding.

## 1. Reproduction — byte-consistent

Ran `rc-g24-certification/probe-rc-g24-validator.mts.txt` verbatim (copy at `.tmp-validation/`) under `npx tsx` in this clone. All 16 probe outcomes match the published `validator-probe-results.json` exactly — verdicts, finding counts, finding text byte-identical, exit codes identical. The harness executes green in an independent environment; reproducibility confirmed.

## 2. RT-G24V-01 — confirmed statically and behaviorally

**Static (independent of RT):** `scripts/validate-rc-g24-uat-rollup.ts:99` invokes `validateRcG24Rollup(rollup, probe, { expectedBranch })` — never passes `g14ApplicableScriptIds`. `lib/rc-g24-uat-rollup.ts:1267` defaults the option to `null`; `:854` gates the cross-reference check on non-null. Production CLI path ⇒ check structurally inert. Confirmed exactly as filed.

**Behavioral differential (my run):**
- P1a (mutation without injection — production semantics): **pass / 0 findings / exit 0** — dead control live-demonstrated.
- P1b (identical mutation with injection): **fail / 1 finding / exit 1** — `consequential-mutation gate lacks the required 'g14_cross_reference' assertion`.
- P0b amplifier confirmed: the implementer's own stock valid fixture FAILS under injection — no known package satisfies the control today.

## 3. Second-order consequence RT's disposition analysis does not enumerate (additive, not contradicting)

Repair option (a) — CLI derives and injects the canon applicability set — has a **trailing artifact-production dependency**: once injection is live, every binding-run EG record covering a consequential-mutation gate must actually carry conforming `g14_cross_reference` assertions or validation fails closed (correct behavior — but the executor must know in advance). P0b proves the implementer's own fixture lacks them, which strongly suggests current assembler/executor templates do not emit them either. **If the CTO chooses repair, the disposition must cover BOTH sides: CLI injection AND executor/assembler conformance** — otherwise the binding-run validation will fail at the ceremony on a correct-but-unprepared enforcement, with the freeze clock running. Recommend CTO's disposition explicitly assign the artifact-side conformance verification (whoever owns the assembler) so the first injected validation is not the first time anyone checks real packages conform.

## 4. Limitations corroboration

RT-G24V-02/04/05/06/07 all reproduced as documented in my run (P2/P7/P8/P9/W4 outputs identical). Assessment concur: none fail-open; all must ride the certificate. The certification protocol checklist (Stages A-E) correctly incorporates the CI-binding dispatch-at-exact-pin method (cited as alva §2/§4) — cross-verified consistent with my `rc-ci-binding-feasibility-and-evaluator-audit` evidence.

## 5. Machinery verdict

Concur with RT: machinery sound with RT-G24V-01 requiring explicit disposition before binding-run validation; silence not an option. This lane's binding-run artifact verification will include the Stage-D step (repaired-injection differential re-probe or waiver-document review) when the disposition lands.

## Posture

Escrow repair 0248 still in implementation (arsen); verification harness staged and validated (`verify-arsen-0248.cjs` — full mechanics PASS against the reference design). Dress-rehearsal artifact watch continues.
