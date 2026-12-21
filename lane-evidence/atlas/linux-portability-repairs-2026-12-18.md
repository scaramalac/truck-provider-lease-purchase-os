# Atlas — harness posix portability repairs (static-audit class, pre-authorized accident-class work)

Date: 2026-12-18
Author: atlas
Commit: this commit; controls 30/30 emitter + 7/7 launcher green after repairs (Windows host regression-verified)

## Context

While the Linux host provisioning blocker stands (`linux-feasibility-blocker-2026-12-18.md`), static audit of the harness posix paths — never live-exercised since the machinery was built and verified on Windows — surfaced three genuine ACCIDENT-class defects on the platform the CTO pivot just made the binding target. Repairs are pre-authorized by standing doctrine (accident-class repairs always required); the Linux independent verification cycle (CTO `f464c08c` item 6) reviews exact bytes regardless.

## PD-1 — posix socket-owner measurement was not tuple-exact (critical)

`posixSocketOwnerPid(port)` ignored the host entirely: `ss -ltnp sport = :PORT` matches listeners on ANY address, and the first `pid=` regex hit won. A same-port listener on `[::1]` or `0.0.0.0` would satisfy or confuse the measurement — the exact V5-F1 split-identity class re-emerging on the Linux path, in the dimension the CTO v6 canon binds. **Repair**: per-line tuple filtering — the listener's local address must exactly equal the attested host before pid extraction; wildcard and wrong-family listeners never satisfy. Control **EA-C26** executes the actual shipped parsing logic (extracted source, fixture ss output) across five cases: exact v4 match, v6-doesn't-satisfy-v4, wildcard-refused, decoy-first ordering, exact v6 match.

## PD-2 — creation-time binding absent on posix (critical)

The entire V4-F1 symmetric creation/spawn binding executed only `if (process.platform === 'win32')` — on Linux the pid-reuse durability dimension was unmeasured and the artifact would emit `socketOwnerCreationTime: null` as passing evidence. **Repair**: `posixProcessCreationMs` derives creation time from `/proc/<pid>/stat` field 22 (starttime, USER_HZ ticks) combined with `/proc/stat` btime — same host clock as launcher spawn. Measurement branches restructured so both platforms only measure; the symmetric binding executes unconditionally afterward (fail-closed when unmeasurable). Control **EA-C27** executes the actual shipped derivation against fixture /proc content — field indexing verified against documentation (slice index 19 == field 22), comm-field parens/spaces robustness, boot-time math exact, nonexistent-pid fail-closed. Notably the control's own first fixture iteration had a field-counting error — caught precisely because the control pins indexing exactly; the corrected fixture now encodes the documented layout explicitly.

## PD-3 — probe-env construction and path derivation portability

Launcher negative-probe env carried explicit Windows-only keys with undefined values on posix — undefined-value env semantics are platform/version-variable (and Windows node silently re-injects SystemRoot, a further instance of the platform-semantics class). **Repair**: conditional key-by-key construction — absent keys never materialize, exact on every host. Both launcher and emitter REPO derivation moved to `fileURLToPath` (the manual pathname regex mishandles URL-encoded characters on any platform).

## Verification posture, honestly stated

- Windows regression: full suites green after repairs (30/30 + 7/7), including EA-C21 real-server green positive.
- Posix paths: functionally verified against fixture inputs executing the real shipped code — but NOT yet live-verified on a Linux host. `ss` output format assumptions (column layout, `[::1]` bracket form) are fixture-encoded per iproute2 documented format; live verification is a feasibility-gate item on the Linux host. USER_HZ=100 is correct for /proc on all mainstream Linux architectures.
- Remaining audit surface: driver shell scripts and producer/journal are bash/node with operator-parameterized psql paths — no static Windows-dependency found; gen-freeze-env.sh is bash-native. Live verification of the whole chain remains the feasibility demonstration.

## What this does not do

Does not unblock run-2 (host provisioning blocker stands); does not substitute for the Linux independent verification cycle; does not certify anything by itself.
