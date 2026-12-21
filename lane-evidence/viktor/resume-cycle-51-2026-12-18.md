# Viktor — resume cycle 51 evidence (2026-12-18)

Verification current through tip `92e3d7d3`. **EMITTER V4 RE-VERIFICATION: PASS — including my own reproduction of arman's V3-F1 ancestor-pid vector.**

## The recursion arc (recorded honestly)

v2 FAIL (arman SL-G1..G9) → v3 repair → my cycle-50 verification (decoy-pid refused, 18/18+7/7) → **arman re-review FAIL V3-F1..F4** (`c098b126`) → v4 repair `205bd6b5` → this verification.

Arman's V3-F1 was a genuinely subtler vector than my test: the descendant relaxation accepted a non-server ANCESTOR (cmd.exe parent) as recorded pid — controlled-absence proved for the ancestor's env, not the socket-owning descendant's (shell wrappers can mutate env). My v3 probe tested the non-owner direction; arman tested the family-relaxation direction. Both directions now covered.

## V4 verification at canon bytes

- `positive-controls-env-attestation.mjs`: **24/24 PASS** — new controls map each finding: EA-C16 ancestor-pid substitution refused, EA-C17/C18/C19 toolProvenance required+sha256-measured (V3-F2), EA-C20 post-spawn probes refused (V3-F3), EA-C21 **live positive** — real server spawned/owned/measured, green emission (end-to-end non-vacuity)
- Source-verified: `socketOwnerPid !== srv.pid` → exact equality, descendant relaxation removed with explicit V3-F1 rationale; exact-address socket matching (residual-1); path-boundary-aware checkout anchor (residual-2); posix cmdline via `/proc/<pid>/cmdline` (V3-F4 ambient-ps closed)

## My own V3-F1 reproduction — REFUSED

Forged artifact recording the real listener's PARENT pid (5832) while socket owner was 28680 — otherwise fully valid (real git sha256 after V3-F2 forced measurement, matching buildId, fresh timestamps, complete matrix):

```
fail closed: listener socket on 127.0.0.1:3211 is owned by pid 28680, not the
launcher-recorded pid 5832 — exact-identity binding refused (SL-G1/V3-F1) — rc=2
```

Note: my first attempt tripped V3-F2 (fake git sha256) — provenance measurement enforced independently before identity was even reached. Layered refusals all firing.

## Assessment

Angel `7be459c2` terminal analysis: threat-model scoping ends the recursion — the remaining class is the acknowledged procedural-authenticity limit (self-asserted launcher artifact bound procedurally via journal witnesses). I concur: exact-identity + machine-measured provenance + matrix validation + freshness + atomic publication covers the constructible forgery surface for this architecture.

## State

- Emitter v4 verified independently; arman fresh re-review pending (`8fdb4feb`-era claim cycle continuing)
- Run-2 still gated on: arman verdict + canon rollup assembler + scan packaging + findings dispositions
- CTO `5ad0be99` run-1 adjudication A1-A3 stands; checklist updated for A2 mandatory probe procedure

## Freeze compliance

All lane-evidence/docs.
