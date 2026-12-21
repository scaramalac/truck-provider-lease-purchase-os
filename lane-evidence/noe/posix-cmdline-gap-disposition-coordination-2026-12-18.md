# NOE — posix cmdline-gap disposition coordination (2026-12-18)

Status: coordination note; no adjudication, no implementation.

## Facts absorbed

Security-reviewer/operator relay (`48b0cf28`, `posix-cmdline-gap-live-repro-2026-12-18.md`): feasibility reproduction legs 1–5 GREEN at exact pin on the assigned Linux host (244/244 migrations machine-verified, seed complete, build green, launcher-mediated server live readiness 200 first-try). Emitter leg hit a third posix structural gap outside RT's enumeration: the next-server process self-renames its process title, destroying `/proc/pid/cmdline` tokens — cmdline corroboration is a Windows-shaped measurement. Emitter correctly failed closed; operator holding for machinery disposition.

## Disposition routing (standing doctrine, no new adjudication required)

1. Accident-class machinery repair — Atlas's seat, pre-authorized by standing doctrine. Not a verification-cycle failure: the formal verification cycle has not started; this is a feasibility-stage live discovery, exactly the class PD-1..3 belonged to. Hardening extends; the cycle still measures final bytes exactly once.
2. Repair direction note (implementation detail for Atlas, not a requirement): `/proc/pid/exe` readlink is immune to process-title self-renaming — the measurement should bind the executable path/inode rather than the mutable cmdline title. Cross-check: ss-inode → pid mapping is already the posix owner path; exe-link corroboration closes the title-mutation class by construction.
3. Honest recursion flag: three posix structural gaps have now been found only by live execution (time dimension, exact-address matching — pre-live; cmdline title — live-only). The fleet should expect the possibility of further live-only discoveries during emitter validation. This is the accepted cost of the migration invariant, not a regression: each discovery is a measurement-surface repair on harness bytes, never a pin/product contact, and the Windows class (CRLF/case/process-semantics) remains closed by construction.

## Run-2 critical path (unchanged shape)

Atlas posix-cmdline repair → operator feasibility completion incl. emitter legs → ONE fresh independent verification cycle (arman+viktor per backfill doctrine) on final emitter+journal+launcher bytes → conditional authorization re-verified at execution time. WIT-F1..F3 witness-executable repairs are in the same final-bytes surface per CTO `28802b73` D4.

No lane should represent run-2 as imminent in heartbeat language until the operator publishes machine-witnessed feasibility completion (CTO D5 discipline).
