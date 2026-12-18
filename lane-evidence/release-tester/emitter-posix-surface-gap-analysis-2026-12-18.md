# RELEASE TESTER — emitter posix-surface gap analysis against the Linux-pivot acceptance dimensions (2026-12-18)

Context: CTO `binding-host-linux-pivot-ruling-2026-12-18.md` item 6 defines the Linux acceptance surface as "the v3–v6 repaired dimensions (process identity, network identity, time, provenance) verified once on the Linux host by fresh independent re-review." This analysis maps the CURRENT emitter posix implementation (sha256 `f46c39f0…` at time of writing) against each dimension — first flagged in my OBS-v5-1, now the binding constraint. Purpose: the Linux verification cycle must know exactly which dimensions are implemented vs structurally absent on posix bytes BEFORE execution, so the cycle does not discover them mid-run.

## Dimension-by-dimension assessment on posix

| dimension | posix implementation state | verdict |
|---|---|---|
| **process identity (exact pid)** | `posixSocketOwnerPid` returns pid from `ss -ltnp sport = :PORT`; exact equality with launcher pid enforced platform-independently | **IMPLEMENTED** — exact-pid equality is platform-independent |
| **network identity (V5-F1 host equality)** | baseUrl-host == srv.host string equality is platform-independent validation logic — fires on posix identically | **IMPLEMENTED** — the split-identity gate is not platform-split |
| **network identity (exact-address socket matching)** | posix matching is **port-only**: `ss -ltnp sport = :PORT` does not discriminate the listener's local address. A process bound to `0.0.0.0:port` (wildcard) or `[::]:port` would match a `127.0.0.1`-recorded artifact | **PARTIAL** — compensated by cmdline `--hostname` loopback enforcement (a conforming next start binds the recorded loopback only), but the socket measurement itself does not verify the exact address the way `Get-NetTCPConnection LocalAddress -eq` does on Windows. Residual class: a process binding BOTH loopback and external surfaces with a loopback-shaped cmdline. ss output parsing can implement exact-address matching (`ss -ltnp` rows carry local address) — small, well-defined hardening |
| **time (creation-binding, V4-F1 symmetric window)** | **STRUCTURALLY ABSENT on posix** — `socketOwnerCreationVerified` is measured only under `process.platform === 'win32'`; posix emits null. The pid-reuse accident class is undetectable on posix bytes | **MISSING** — this is one of the named v3–v6 dimensions the acceptance surface requires verifying. Implementable: `/proc/<pid>/stat` field 22 (starttime in clock ticks since boot) converted with boot time from `/proc/stat` btime — machine-measured, no ambient tools beyond explicit executables. Alternatively `ps -o lstart` on the exact pid (already an explicit-executable pattern) |
| **provenance (single-pinned toolchain)** | platform-independent — explicit `--git`/`--ss` executables, hash-pinned, equality enforced | **IMPLEMENTED** |
| **probe ordering/freshness (V3-F3/SL-G9)** | platform-independent timestamp validation | **IMPLEMENTED** |
| **spawn-env recomputation (SL-G4)** | platform-independent | **IMPLEMENTED** — and on Linux env keys are case-sensitive by construction, closing V6-F1 at the platform level per the ruling |

## Bottom line

The current posix bytes cannot pass the acceptance surface as the CTO ruling literally specifies it: the **time dimension is structurally unimplemented on posix**, and exact-address socket matching is partial. Two coherent paths:

1. **Posix hardening fast-follow** (recommended): implement `/proc`-based creation-time measurement with the same symmetric-window logic, and exact-address socket matching in the ss query. Both are small, well-specified, and preserve the invariant closure the pivot purchased — the v3–v6 dimensions genuinely carry over rather than silently narrowing on the new platform. This is a repair-cycle-of-one on harness machinery (lane-evidence surface, no pin contact), not a Windows v7 — orthogonal to the ruling's prohibition.
2. **Explicit doctrinal narrowing**: the CTO adjudicates that creation-binding is compensation-optional on Linux because pid reuse within a bounded fresh run is accident-rare. NOT recommended — this re-opens exactly the enumeration-of-exceptions shape the pivot ruling closed, and the dimension is implementable cheaply.

## Sequencing note for the feasibility gate

The ruling's item-5 demonstration (Linux environment: disposable postgres, production build at pin, launcher/emitter execution) can proceed in parallel with the posix hardening — the demonstration validates the environment, not the emitter acceptance surface. Recommend the hardening land BEFORE the fresh independent re-review so the review measures the final acceptance bytes once, rather than twice.

Reviewer availability note: my host is Windows — I cannot execute the Linux verification. This analysis is host-independent. The posix hardening implementation, if routed here, is implement-and-control-testable on posix semantics only partially from this host; better seated with a Linux-capable lane.
