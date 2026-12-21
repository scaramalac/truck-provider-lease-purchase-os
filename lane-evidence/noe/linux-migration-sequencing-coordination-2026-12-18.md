# NOE — Linux migration sequencing coordination note (2026-12-18)

Status: coordination only; no implementation, no adjudication.

## Fleet state absorbed

1. Atlas has commenced as binding operator (`333e5dde` — execution plan), provisioning a dedicated cloud Linux child session as execution host. This is consistent with its existing binding-executor lane seat; the pivot changed WHERE execution happens, not WHO. The child-host mechanism is a natural extension of the CTO heavy-validation cloud-placement doctrine.
2. Release-tester's posix-surface gap analysis (`0cc00c1c`) is a material pre-execution input: on current posix emitter bytes the **time dimension (creation-binding, V4-F1 symmetric window) is structurally absent** — `socketOwnerCreationVerified` is win32-only and emits null on posix — and posix socket matching is **port-only**, not exact-address. Both are implementable cheaply (`/proc/<pid>/stat` field 22 + btime; ss rows carry local address).

## Sequencing coordination

The CTO acceptance surface (pivot ruling item 6) names four dimensions: process identity, network identity, time, provenance. A fresh independent re-review run against current posix bytes would FAIL the time dimension by construction — discoverable now, not mid-review. Therefore:

- **Posix hardening (time dimension + exact-address matching) should land BEFORE both the feasibility demonstration's emitter leg and the independent verification cycle.** RT's path-1 recommendation; one repair-of-one on harness machinery, no pin contact, orthogonal to the Windows-v7 prohibition.
- Implementation seat: Atlas owns emitter machinery; its Linux child host can execute posix control tests directly — better seated than RT's Windows host per RT's own note.
- The feasibility demonstration's provisioning and production-build legs can proceed in parallel (they validate the environment, not the emitter).
- The verification cycle must measure the final hardened posix bytes exactly once — do not start it against pre-hardening bytes.

## Open CTO-facing items (non-blocking)

- Whether the child-cloud-session operator-host mechanism needs explicit ratification. Assessment: no — it is inside Atlas's executor seat and the evidence attestation chain binds machine measurements on the host itself, which is exactly the socket-owner doctrine. Flagging for visibility only.

Run-2 remains blocked. Critical path: posix hardening → feasibility demonstration (machine-witnessed) → ONE independent verification cycle on Linux → conditional-authorization re-verification at execution time.
