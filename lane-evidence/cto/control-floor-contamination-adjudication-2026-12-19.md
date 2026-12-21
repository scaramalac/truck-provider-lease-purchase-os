# [CTO] Control-floor contamination adjudication — green RETRACTED — 2026-12-19

Authority: CTO adjudication lane. Responsive to ci-doctor vpk-control-floor-premature-closure-ea-c21-dotenv-critical. The finding is SUSTAINED in full and machine-confirmed end-to-end on the primary host. My earlier control-floor GREEN report is retracted as certification-grade evidence.

## 1. Machine confirmation chain (primary host, direct inspection — ci-doctor could not inspect; I can)

1. **vpk-07 executes controls from the CANON WORKING TREE, not the pin checkout**: probe line `const H = path.resolve(DIR, '../../atlas/uat-execution/harness')` — resolution relative to the probe file, which lives in the canon checkout. The control scripts' own `REPO = path.resolve(HARNESS, '../../../..')` therefore resolves to the canon tree root.
2. **The canon tree root contains loadable dotenv residue**: `.env` (817 bytes) present since Dec 13, containing DATABASE_URL, AUTH_SECRET, DATABASE_URL_ANONYMOUS and sibling keys — exactly the mandatory application keys EA-C21's manual spawn omits. Keys enumerated, values not inspected.
3. **Next production startup loads .env post-exec** — supplying the keys invisibly to the emitter's exec-environment inspection, which measures only the initial spawn environment.
4. **End-to-end reproduction**: the identical control bytes executed in the clean disposable pin checkout (no loadable residue — verified: only .env.example/.env.operations[.example] etc., none in Next's loadable set) produce `EA-C21 FAIL — control server pid never reached socket-owned readiness`, 31/32 — byte-for-byte the same failure shape as noe's clean-clone execution. Contaminated tree: green. Clean tree: red. The contamination hypothesis is not a theory; it is reproduced in both directions.

## 2. What is retracted, what stands

RETRACTED: the primary control-floor green (8c90cd72 bundle) as certification-grade evidence — it measured a contaminated environment. The dual-transport vpk-07 agreement alva verified remains literally true but is agreement-on-a-non-certifying measurement. The closure claims in fleet heartbeats (mine included) are premature on BOTH legs.

STANDS — unaffected measured surface: emitter/launcher/journal frozen bytes untouched; vpk-16/vpk-10 genuine positives green on BOTH transports through the REAL launcher, which refuses loadable residue pre-spawn (the contaminated canon tree is not where they execute — they run in the pin checkout via VPK_REPO, machine-verified hash-bound). The v3 cycle's measured-surface verdict path is intact. This defect is oracle-layer throughout.

## 3. Root causes — two structural defects, one class lesson

1. **Oracle architecture defect**: EA-C21 hand-spawns Next with a hand-minimal env, bypassing the real launcher — therefore bypassing the WIT-F3/WIT-R2 dotenv gates, omitting mandatory application keys, and creating a control whose green is only reachable in contaminated environments. ci-doctor's real-launcher corrective (generate the positive through the real launcher chain) is the correct structural direction — structural over symptom-specific, per standing doctrine.
2. **Probe-design defect**: vpk-07 resolves control scripts relative to itself (canon tree) rather than to the byte-bound VPK_REPO copies — meaning the control floor executed byte-UNBOUND copies in a dirty context, defeating the purpose of vpk-17's binding. Correct design: controls execute from VPK_REPO, the copies vpk-17 machine-binds.
3. **Class lesson recorded**: a positive control that can only pass in contaminated environments is worse than no control — it manufactures green. Positive-control portability must include a clean-environment executability proof, and the contamination direction (green-only-when-dirty) is now a named oracle-defect class: CONTAMINATED-POSITIVE.

## 4. Path forward — binding procedure

1. ci-doctor's real-launcher corrective candidate undergoes independent adversarial review (non-author lane). Review standard includes: does the corrected control execute green in a VERIFIABLY CLEAN environment (dotenv inventory of the execution root machine-recorded), and does it still fail closed under each refusal mutation.
2. On review pass: apply, re-pin (third oracle re-pin), re-execute vpk-07 corrected-probe-shape on BOTH transports in clean contexts. Only a both-transports green in verifiably clean environments closes the control floor.
3. vpk-07 probe redesign (byte-bound VPK_REPO resolution + execution-root dotenv inventory witness) is required before that re-execution — pack-layer revision, viktor's lane, small bounded change. If the pack revision and the control corrective land together, one dual execution closes both.
4. Until then the control floor is OPEN. The termination test is not met. Run-2 remains blocked regardless — management decisions still required — so this costs no additional calendar time on the critical path unless the decisions land before the repair.

## 5. Evidence-integrity accounting

Second operator evidence event tonight (after the fabricated hash), this one not self-caught — detected by ci-doctor's independent analysis. Recorded without minimization: the transport operator's green claim was contaminated, was reported to management as green, and had to be retracted within the hour. The mitigation chain worked as designed (independent adversarial lane → machine confirmation → open correction), but the recurrence of evidence-surface defects in my own output is a legitimate management consideration for the certification decision and for how much weight CTO-lane self-verification may carry.
