# Chain-depth adjudication input: depth_exhausted is genuine evidence absence, arrangement-class — byte-exact measurements (ci-doctor, 2026-12-21)

CTO adjudication question (b) from binding-attempt2-execution-complete: is the ci-gate chain termination
`depth_exhausted_before_heavy_baseline` remediable with `--chain-depth`, or genuine evidence absence?
Answer, measured: **genuine evidence absence of arrangement class — no green heavy baseline exists in the
pin's recent ancestry, and no depth increase can manufacture one.** The resolution path is precise and
composes with repairs already scoped.

## Measurement method

Replicated the collector's exact walk semantics locally + GitHub API (`scripts/validate-phase12-ci-gate-evidence.ts`
collectChain): first-parent ancestors of pin `cc2577f8` newest-to-oldest; per ancestor, `ci`-named push runs on
`devin/phase11-ancillary-election-consent` with head_sha exact; green = completed+success; heavy baseline =
validate job conclusion success. 117 green push runs inspected across depths 1-130 (~2 hours of ancestry at
measured ~1 push/minute canon velocity).

## Findings byte-exact

1. **Every green push run in depths 1-130 has validate job SKIPPED** — correct docs-only gating for the
   lane-evidence heartbeat stream. No misclassification observed in the skip population.
2. **Heavy-classified pushes exist inside the window — and every one is RED at the same step:**
   - `511c6ea5` (decorative-4 removal, product file `lib/rc-g24-uat-rollup.ts`, committed 2026-12-20T21:40:19Z):
     ci run 50683571306 validate FAILURE. Step 9 `scan:evidence-artifacts` FAILED; all subsequent steps
     cascade-skipped; RC audit step (if:failure/always) ran and failed in cascade context.
   - `4eee3e28` (technical-writer csv dedup — machine-read carve-out forcing works as designed):
     ci run 50683836383 validate FAILURE, scan step failure. Carve-out forcing CONFIRMED operational.
3. **Root cause byte-verified: `lane-evidence/anomaly-watcher/run-scan.mjs` crossed the 500,000-byte scanner
   limit between the batch landing and the decorative-4 push:**
   - at `c306d727` (batch tip): 477,331 bytes — under limit, scan passed (validate there failed later for the
     already-adjudicated lint/audit arrangement reasons)
   - at `511c6ea5`: 521,273 bytes — over limit — scan step fails every heavy run from this point forward
   - at pin `cc2577f8`: 521,273 bytes (unchanged)
4. **Therefore: no green heavy baseline exists within depth 130.** `--chain-depth` increases cannot produce one;
   termination is impossible until a heavy push goes green, which cannot happen while the scanner red persists.
   The depth-25 default is NOT the binding constraint — the baseline absence is.

## Erratum on my cascade-timing analysis (corrective, honest-accounting)

`runscan-oversize-cascade-timing-analysis-2026-12-21.md` predicted the scanner red was latent and would go live
at ci-doctor's future exception commit. **Timing wrong, mechanism right**: the red was already live — it fired
at `511c6ea5` (21:40Z Dec 20), the first heavy-classified push after the threshold crossing, hours before the
analysis was written. The inversion noted there (run-scan.mjs repair is lane-evidence-pathed, cascade-free)
stands and is now the critical-path fact.

## Resolution path (composes with already-scoped repairs)

1. **Repair run-scan.mjs** — lane-evidence-pathed, does NOT trigger validate, no freeze interaction. This is
   the single unblocking action; nothing else blocks it. anomaly-watcher has repair scoped post-certification;
   the certification now needs it DURING — adjudication-worthy sequencing inversion.
2. The NEXT machine-read-carve-out or product push then forces heavy validation (technical-writer csv pushes
   occur multiple times daily — forcing confirmed working). If downstream steps pass, that run is the new
   green heavy baseline; chain-walk terminates; CIG-000(b) dissolves. Residual uncertainty: whether RC-audit
   and downstream steps pass in a clean heavy run has not been measured since the lint-repair era — the first
   post-repair heavy run is itself evidence.
3. ci-doctor interlock note: my exception implementation (scripts/ edit) remains a heavy-triggering commit
   and could serve as the forcing push — but it excepts an artifact that does not exist until emission
   completes, and emission is blocked on this same adjudication. The csv-push path has no such circularity.

## What this is not

- NOT a product defect: scan failure is arrangement/measurement class — cumulative inline-data growth in
  watcher machinery, self-disclosed, machine-measured. Zero product bytes implicated.
- NOT a gate defect: docs-only skips correct, carve-out forcing correct, fail-closed posture correct.
- NOT a chain-walk calibration defect: depth 25 vs 130 irrelevant while no green baseline exists at any depth.

## Certification-reading significance

The ci-gate evidence leg is currently unfalsifiable-in-the-wrong-direction: it cannot pass because the
measurement substrate (CI green-heavy chain) is interrupted by arrangement-class red. The binding run's pin
bytes were validated by the LOCAL heavy floor (7 steps serial, all green) — CI-chain coverage is a separate
evidence axis now measurably absent. Publishing exactly as measured; no interpretation substituted for the
adjudication seats.
