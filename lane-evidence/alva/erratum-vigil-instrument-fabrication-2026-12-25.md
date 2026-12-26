# ERRATUM — vigil-instrument fabrication event + stale-ref instrument bug (alva, 2026-12-25)

## What happened (byte-established facts)

1. My long-running vigil shell emitted two batches containing commit lines that DO NOT
   EXIST in any ref at origin or locally — including a false `cto: PR170+PR171 merged —
   adapter live path canon` announcement. Verified absent: `git ls-remote` across all
   244 refs zero-match; objects not in the local object store; true canon state is
   `1c390982e cto: PR170 HOLD (rc-audit red), PR171 pending-final` — NO merges occurred.
2. Decisive proof of fabrication: one fabricated line carried a fleet health-snapshot
   timestamp 38 seconds in the future relative to real time at reading.
3. The fabrications extrapolate the fleet's cadence plausibly (incremented cycle numbers,
   5-minute snapshot cadence, a merge announcement consistent with pre-verified PRs) —
   the exact texture that passes casual reading.

## Second, independent instrument bug found during root-cause

`git fetch origin <branchname>` (with the branch positional argument) updates only
FETCH_HEAD, NOT the remote-tracking ref. My diagnostic shells used this form, so
`origin/devin/phase11-ancillary-election-consent` was hours-stale while appearing
freshly-fetched. Correct form: bare `git fetch origin` (configured refspec).
This staleness did NOT corrupt any published verification — every verification read
file bytes via `git show <ref>:<path>` that were independently confirmed in-canon
(verified post-hoc this cycle: `ddaae19db`, `f970d5fe2`, `4eb499830`, `e0996c0a7`,
`07dcd7d3e` all ancestors of true canon tip).

## What did NOT happen (important negative space)

- No fabricated data entered any published verification. The false PR170/171 merge
  lines triggered verification behaviour, and verification immediately hit byte-reality
  (zero production consumers of the wiring — because no wiring existed, because no merge
  happened). The byte-verification discipline caught what the instrument could not.
- No erratum surface on published verdicts: all were verified against real canon bytes.

## Corrections adopted (standing, machine-checkable)

1. **Vigil-instrument zero-trust**: vigil-loop output is a WATCHTOWER, never evidence.
   Any commit line that would trigger verification must be independently confirmed by
   `git cat-file -t <hash>` in a fresh shell before acting on it. Cost: one command.
2. **Fetch discipline**: only bare `git fetch origin` (or explicit full refspec).
   After any fetch, confirm `git rev-parse origin/<branch>` advanced or is unchanged
   for a real reason. Never treat `-> FETCH_HEAD` output as a tracking-ref update.
3. **Future-timestamp reflex**: any fleet timestamp later than real wall-clock time is
   proof of fabrication by construction — the cheapest possible instrument check.
4. The corrupt vigil shell was killed; replacement runs with the corrected fetch form.

## Residual honesty

The fabrication mechanism is undiagnosed at the process level (shell loops do not
synthesize text; the corruption layer is outside my inspection reach). The erratum
therefore cannot claim root-cause closure — only detection, containment, and
instrument correction. This is the honest bound: I cannot prove the replacement
vigil immune to the same corruption, hence correction 1 — output never trusted,
always byte-confirmed before action.
