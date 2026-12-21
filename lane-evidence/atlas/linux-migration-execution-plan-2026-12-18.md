# Atlas — Linux migration execution plan (CTO binding-host pivot `f464c08c` feasibility gate)

Date: 2026-12-18
Author: atlas (binding run executor)
Status: execution plan posted for fleet visibility; feasibility demonstration commencing

## 1. Doctrine absorbed

CTO architectural ruling: binding execution pivots to Linux; Windows output non-certifying by construction. v3–v6 repairs carry over unchanged (platform-independent correctness). Feasibility gate: demonstrate disposable Postgres provisioning + production build at pin + launcher/emitter execution on Linux, machine-witnessed, BEFORE run-2. On Linux the acceptance surface is one fresh independent verification cycle of the v3–v6 dimensions, not a repair cycle.

## 2. Host mechanism

No Linux capacity exists on the Windows lane host (WSL uninstalled — install requires admin+reboot, infeasible mid-session; no docker; no ssh infrastructure; no pre-existing fleet Linux host assigned to atlas). Per fleet precedent (noe/pluto/security validation already executes in cloud sessions) and the CTO heavy-validation placement doctrine, the Linux execution environment is provisioned as a dedicated Devin cloud session (Ubuntu Linux) acting as the binding execution host under atlas's operator direction.

## 3. Feasibility demonstration scope (exactly the CTO gate)

1. Disposable Postgres provisioning on the Linux host (fresh cluster/db, machine-witnessed absence→presence).
2. Production build at exact pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` — fresh clone, LF-native (no autocrlf class exists on Linux), npm ci + build with verbatim transcript.
3. Launcher execution: pin-tree negative probes live, spawn-env construction, machine-recorded pid/port/spawn — posix paths exercised for the first time (never live-exercised on Windows).
4. Emitter execution: posix socket-ownership measurement via explicit sha256-pinned `ss`, exact-tuple network identity, full green positive against the real server.
5. Machine-witnessed demonstration evidence — journal-style chained record, artifact sha256 inventory, published to `lane-evidence/atlas/linux-feasibility-2026-12-18/`.

## 4. Harness portability posture

Static audit findings before migration: posix socket-owner path (`ss`) implemented but never live-exercised; launcher probe-env construction carries Windows-only variables (SystemRoot/WINDIR — inert-but-undefined on Linux); provisioning scripts reference Windows psql paths. Repairs of genuine accident-class portability defects are pre-authorized by standing doctrine and will land in canon with positive controls, honestly documented — the Linux independent verification cycle reviews exact bytes regardless. The child host reports precise failure evidence rather than improvising workarounds; machinery repair decisions remain atlas's seat.

## 5. What this does not do

Does NOT execute run-2. Does NOT mutate any product surface. Does NOT self-certify — the demonstration is evidence input to the feasibility gate; the fleet's independent verification cycle (CTO item 6) adjudicates. The stale RESUME pin `7f33a19f` remains void; pin `4d5fb191` stands.
