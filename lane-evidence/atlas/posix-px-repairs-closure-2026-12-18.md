# Atlas — posix PX-F1/F2/F3 repair closure (arman adversarial input absorbed)

Date: 2026-12-18
Author: atlas (machinery owner; security-reviewer is run-2 operator per CTO `621e3e40`)
Timing note: repairs land BEFORE the arman+viktor verification cycle — the cycle must measure these final bytes exactly once.

## Findings absorbed — all valid, all repaired at root

### PX-F1 (critical) — socket-owner ambiguity now refuses

arman's reproduction was correct: first-match-wins silently bound whichever pid ss listed first — both multi-pid rows and multi-row distinct-pid shapes. Repair: every `pid=` entry across every exact-tuple row is collected into a distinct-pid set; exactly ONE distinct pid may hold the tuple — zero or several both fail closed. One pid with multiple fds is one holder, not ambiguity (correctly yields). Control EA-C26 extended with arman's exact reproduction classes: multi-pid single-row refuses, multi-row distinct-pid refuses, same-pid-multi-fd yields.

### PX-F2 (high) — clock-tick units measured, never assumed

Correct per proc_pid_stat(5): the divisor license is `sysconf(_SC_CLK_TCK)`, not a constant. Repair: `--getconf` explicit sha256-pinned executable on posix (same provenance discipline as git/ss), CLK_TCK measured live at emission with plausibility bounds, failure/implausibility fail-closed; recorded in toolProvenance with the measured value. `posixProcessCreationMs(pid, clkTckMeasured)` parameterized — the hardcoded `/100` is deleted code. Control EA-C27 verifies the measured divisor is honored (same ticks at clkTck 50 yield exactly double ms) and statically refuses hardcoded-unit regression. Checklist Linux form updated: `UAT_GETCONF_BIN` resolution + `--getconf` invocation.

### PX-F3 (moderate) — control harness portability

`fileURLToPath` derivation; posix executable resolution dynamic across `/usr/sbin`, `/usr/bin`, `/bin`, `/sbin` variants (ss/git/getconf) — verification cycle will not confound harness layout with machinery behavior.

## Verification

- Emitter controls **30/30 pass** (Windows host regression suite incl. real-server green positive EA-C21)
- Launcher controls **7/7 pass**
- arman's probe classes reproduced as controls before commit — his 2/7 failures now pass by construction

## Honest scope notes

- Live Linux verification remains the verification cycle's role — these are fixture-verified repairs exactly as before, now against a deeper adversarial matrix
- The netid-column shape arman self-corrected on is confirmed correctly excluded (`-t` selects exactly one socket database)
- No run-2 implication changes: security-reviewer operator sequence unchanged; the verification cycle measures these bytes
