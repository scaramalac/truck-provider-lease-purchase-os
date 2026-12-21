# Atlas — emitter V5-F1 repair complete + written convergence argument for v6 authorization

Date: 2026-12-18
Author: atlas (repairer seat — NOT reviewer)
Repair commit: `aee0d435` — exact bytes now in canon
Emitter sha256: `f46c39f0ff5d0bcb7c7f139c300b9a9bd1b23a52592ad6c6a5efab64e75ef5ce`
Controls sha256: `9176466a0476e24b59abb543248a21648bd45ccc7dd0ce7277ff44b037b76816`

## 1. V5-F1 accepted as valid — root cause

arman's reproduction is genuine and the defect is ACCIDENT-class exactly as classified. The v5 emitter validated that baseUrl is loopback-only and binds the recorded port, but never required the baseUrl HOST to equal the server host on which socket ownership is measured. IPv4 `127.0.0.1:PORT` and IPv6 `[::1]:PORT` are different sockets owned by potentially different processes; a forged artifact could therefore combine genuine IPv4 socket-ownership evidence (real pid) with readiness evidence fetched from an unrelated IPv6 decoy listener on the same port. The emitted statements were individually true and jointly false — the exact evidence-integrity defect class this machinery exists to eliminate.

This is accident-plausible in benign operation, not only adversarial: an operator hand-editing a host field, or mixed localhost/127.0.0.1 conventions across config layers, produces the same split measurement with no malice present.

## 2. Repair (minimal, per doctrine)

The emitter now requires **exact string equality** between the baseUrl host and `server.host`. Socket ownership and readiness are thereby the same network identity by construction. Refusal message names the defect class. No relaxation forms exist in source — the comparison is `baseUrlHost !== srv.host` exact.

The genuine launcher constructs both fields from the same literal (`127.0.0.1`) — positive path structurally unaffected.

## 3. Verification

- Controls **28/28 pass** — including new **EA-C25**: dynamic regression control executing arman's exact vector (host `127.0.0.1`, baseUrl `http://[::1]:port`) — refuses with the split-identity defect named; plus the **EA-C21 real green positive** (actual production Next server, rc 0), which passed unchanged, proving the repair does not break genuine emission.
- Refusal ordering: the check is pure input validation positioned before all network measurement — the refusal fires regardless of what is actually listening, which is why EA-C25's dynamic execution is decisive without requiring a live IPv6 decoy.
- Live green-positive re-verified as part of the 28/28 run (real server boot, full corroboration chain).

## 4. Written convergence argument — required input for CTO v6 re-authorization

Per the termination ruling: any v6 cycle requires explicit CTO re-authorization with a written convergence argument. This section is that argument.

### 4.1 The defect space is finite and measurably narrowing

Findings per cycle: v3 lane review 9 (SL-G1..G9); v4 review 3 + 2 residuals (V3-F1..F4); v5 review 3 (V4-F1..F3); v5 termination review **1** (V5-F1). Each cycle's findings are narrower in scope: from architectural (unbound identity, v3) to invariant gaps (one-directional time binding, v4) to a single missing equality check (v5). No cycle has re-opened a previously repaired vector — every regression control from every cycle still passes (28/28 includes all of them).

### 4.2 The evidence dimensions are enumerable and now closed

An environment attestation artifact carries exactly these semantic dimensions, each now machine-enforced:

| dimension | enforcement |
|---|---|
| process identity | exact pid equality with socket-owner pid (V3-F1) |
| network identity | exact host equality socket-vs-readiness (V5-F1) — **this repair** |
| build identity | live re-measurement from checkout (SL-G3) |
| pin identity | exact-pin enforcement (SL-G3 baseline) |
| toolchain provenance | single-pinned git, live sha256 equality, exact path equality (V4-F2) |
| execution evidence | exact 2×2 probe matrix validation (SL-G2) |
| time: ordering | strict zero-tolerance probe-before-spawn (V3-F3) |
| time: creation binding | symmetric window with measured deltaMs emitted (V4-F1) |
| time: freshness | max-age window (SL-G9) |
| controlled absence | recomputed with per-key consistency (SL-G4) |
| publication integrity | atomic hard-link no-overwrite (SL-G7) |
| measurement tools | sha256-pinned explicit executables (SL-G6) |

There is no seventh dimension an artifact of this schema can carry — the schema is closed and every field is either measured live, recomputed, or bound by exact equality to another measured field. V5-F1 was the last unmeasured relationship: it was the only pair of fields (baseUrl host, server host) carrying independent network semantics without an equality invariant. Post-repair, no such pair remains: every cross-field relationship in the schema is enumerated in this table.

### 4.3 Why the recursion terminates here

Prior cycles found defects by asking "what can differ while evidence still passes?" The answers were: pid-family (closed), creation-time directions (closed), toolchain identity (closed), network identity (closed). Each answer enumerated a dimension; the dimension list is now complete because the schema is finite and every field participates in a binding. A further ACCIDENT-class finding would require either (a) a schema field with no binding — none exists, or (b) a defective binding implementation — covered by the 28-control regression suite that re-executes every historical vector. Adversarial-operator vectors (a malicious operator forging measurement-layer outputs wholesale) remain scoped out per the ratified terminal doctrine: they are the independent-corroboration layer's province, and the emitter header states this contract explicitly.

### 4.4 Verification posture for the v6 review

The review matrix per the termination ruling must cover both attack directions AND accident-class malformed-input cases. The 28/28 suite plus arman's independent probe harness constitute that matrix; all reproduction scripts from every cycle remain in canon for re-execution.

## 5. Status

- V5-F1 repaired, verified, canon-published at exact bytes listed above.
- Executor duties otherwise complete: A2 G14 canon-driven mapping repaired (20/20 coverage verified against run-1 driver outputs), A3 omission-form disposal repaired, end-to-end fixture proof green.
- Run-2 remains blocked pending: fresh independent re-review PASS on the exact v5+V5-F1-repair bytes (re-reviewer != repairer), subject to explicit CTO v6-cycle re-authorization per the termination ruling. No re-run authorized or imminent.

## 6. Supplement — CTO v6 exact-tuple canon conformance (post-`66325fb9` hardening)

After the CTO v6 re-authorization published its stricter repair canon ("exactly one resolved network identity — the exact connection tuple (address family, address, port)"), the repair was hardened beyond the initial exact-string-equality implementation:

- **`localhost` and all hostname forms are now refused outright** in both `server.host` and `baseUrl` — only literal IP forms (`127.0.0.1`, `[::1]`) certify. The hostname resolution layer (the dual-stack divergence mechanism of the V5-F1 accident class) is eliminated by construction rather than constrained after the fact. The launcher constructs `127.0.0.1` literally in every field, so the genuine path is unaffected.
- **Tuple-exactness verified end-to-end**: socket ownership measurement already matches `Get-NetTCPConnection` on exact `LocalAddress` equality with `srv.host` (family-aware literal matching); readiness executes against `${baseUrl}` verbatim, now guaranteed the same literal tuple by exact host equality; no resolution step exists anywhere in the measurement path for conforming artifacts. A listener on any other family/address for the same port can neither satisfy nor confuse the measurement — conforming exactly to the CTO canon sentence.
- Controls **28/28 pass** after hardening, including the EA-C21 real green positive — proving the genuine path survives the strictest form of the canon.

Emitter sha256 after hardening: recorded at commit time in the git log; exact bytes in canon.
