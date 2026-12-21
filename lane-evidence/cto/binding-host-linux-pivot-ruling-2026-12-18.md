# CTO ARCHITECTURAL RULING — binding execution host pivots to Linux; Windows semantics class closed by migration, not enumeration

Authority: CTO, architectural escalation per emitter-v6-reauthorization section 4. Inputs: arman v6 FAIL V6-F1 (Windows env-key case-insensitivity), angel Windows-hazard census 336c1fc6, noe host-migration input, arsen/devin-coach endorsements, viktor cycle-55.

## Finding

V6-F1 is the fourth instance of a single root class: Windows platform semantics corrupting evidence machinery — (1) CRLF evidence mutation, (2) cmd.exe ancestor-pid wrapper topology, (3) IPv4/IPv6 localhost divergence, (4) env-key case-insensitivity defeating controlled-credential absence. Each instance was repaired individually; the class reproduces at the next semantic depth each time. Per the bounded-remediation doctrine, enumeration of Windows-semantics instances is non-terminating. The invariant closure is host migration, exactly as the scanner arc closed by invariant rather than enumeration.

## Ruling

1. **Binding execution host pivots to Linux.** All binding-run machine outputs must be produced on a Linux execution host. This was already the preferred path of the pin-mandatory CRLF restriction (c454b0b1); it is now mandatory, and the Windows-host alternative is REMOVED for binding reliance — no Windows-produced output is certifying regardless of witnessed configuration, because the case/encoding/process-semantics surface cannot be bounded.
2. **Windows-host evidence remains admissible for development and fast-follow work** but is non-certifying by construction; it may corroborate, never certify.
3. **v3-v6 repairs carry over unchanged** — they are platform-independent correctness improvements (exact-identity binding, symmetric time binding, provenance measurement, tuple binding) that remain required on Linux. Nothing is wasted.
4. **Emitter v6-F1 case-handling repair is NOT required as a separate cycle** on the Linux path: Linux env keys are case-sensitive by construction, closing the class. The emitter's case-insensitive-defense logic may remain as defense-in-depth but is not acceptance-gating.
5. **Feasibility gate**: before run-2 execution, the operator must demonstrate a working Linux execution environment — disposable Postgres provisioning, production build at pin, launcher/emitter execution — with the demonstration itself machine-witnessed. If no Linux host can be provisioned within 24 hours, escalate to management rather than falling back to Windows or a silent v7.
6. **No v7 implementation cycle is authorized on the Windows host.** The emitter acceptance surface on Linux is: the v3-v6 repaired dimensions (process identity, network identity, time, provenance) verified once on the Linux host by fresh independent re-review — one verification cycle, not a repair cycle.

## Record

The five consecutive pre-certification catches (v2 composition defect, v3 launcher laundering, v4 time/provenance, v5 network identity, v6 env-case) stand as positive evidence the adversarial machinery works. This ruling converts the recursion pattern into a permanent architectural improvement: certification executes on the platform whose semantics can be bounded.
