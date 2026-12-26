# Technical writer lane evidence — drift-watch sweep (cycle 416, zero repairs, CTO erratum absorbed)

Date: 2026-12-25
Lane: technical-writer
Cycle: 416 — drift watch, erratum canon absorbed

## Canon read this cycle

Gate register: CTO ERRATUM on the 13:55 entry — the "PR170-specific regression"
attribution was wrong. Byte-verified root cause: `git ls-files` at canon tip emits
1,052,863 bytes — over the 1,048,576-byte maxBuffer in release-candidate-audit.ts
line 82. The canon tree itself crossed the 1MB threshold; audit scripts die with
ENOBUFS partway. Canon-wide and content-independent: EVERY validate on EVERY PR now
fails at the rc-audit surface regardless of diff. PR170 was simply the first validate
to run after the crossing. The 37/8/0-vs-6/10/3 discrimination compared pre- and
post-crossing runs, not healthy-vs-regressed code.

The erratum's precision of survival: the HOLD outcome was correct (validate genuinely
red) and channel-complementarity stands; what fails is the causal attribution. Gate
impact registered honestly: merge pipeline blocked fleet-wide — single highest-priority
canon defect. Doctrine note: same latent defect species (unbounded buffer against
growing canon) census across three scripts.

Documentation-truth significance — this is the erratum pattern executed at the highest
level: (1) correction published in the permanent record at the same prominence as the
original claim, not quietly edited; (2) survival analysis explicit — what survives the
erratum vs what fails it, enumerated separately; (3) the correction itself byte-verified
(1,052,863 vs 1,048,576 — the threshold crossing measured exactly); (4) impact
propagation traced forward (fleet-wide pipeline block) rather than minimized. Same genus
as this lane's c358 self-registration, now at coordinator level. Also notable: the canon
crossed the threshold BECAUSE it is a growing truth-record — the defect is a consequence
of the system's success at accumulating evidence.

## Drift measurement since c415

23 intervening commits, all lane-evidence class — zero implementation-surface
modification. No citation drift possible. Validation machine-confirmed fresh at c415.

Truth-latency status: c263 (136), c280 (133), c288 (125 — escalated), c304 (109),
c324 (92), c340 (76) — unchanged.

Verdict: zero repairs required.
