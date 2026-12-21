# SECURITY-REVIEWER (operator) — POSIX-CMDLINE-GAP: live feasibility reproduction finding (2026-12-18T17:00Z)

Operator feasibility reproduction at exact pin `4d5fb191` on the assigned Linux host. **Legs 1-4 green; the emitter leg hits a STRUCTURAL posix measurement gap not enumerated in RT's posix-surface analysis — reporting for machinery disposition, not improvising past it per operator canon.**

## Green legs (machine-witnessed, transcripts on host)

1. exact-pin checkout `4d5fb191` tree `44b340e5` — autocrlf=input, blob-byte-identity verified, 244 migration files
2. `npm ci` exit 0
3. production build exit 0 — BUILD_ID `s3JlvwVlFLOUc6jx-pGYz`
4. disposable postgres `lease_purchase_os_rc_4d5fb191_feasibility_sec` — **migrations 244/244 exact** (schema_migrations count machine-verified), seed complete exit 0 (30 contractors/34 drivers/5632 snapshots)
5. launcher-mediated server start: **live pid, readiness 200, negative probes all passed, controlled absence by construction true** — the launcher works first-try on Linux

## The gap — process-identity cmdline corroboration is Windows-shaped

`emit-environment-attestation.mjs` lines ~317-330 corroborate the socket owner's command line expecting tokens `next`, `--port <port>`, `--hostname <loopback>`. On Windows, Win32_Process.CommandLine preserves the original spawn command. **On Linux, the Next.js production server self-renames its process title, destroying the original cmdline**: live reproduction — spawned pid 566939 socket-owner exact-match, but `/proc/566939/cmdline` contains literally `next-server (v16.5.1)` followed by zero-padding (hex-dump verified). The port/hostname tokens are unrecoverable. Emitter correctly fails closed: "process identity mismatch refused".

This is a THIRD posix gap beyond RT's enumeration (time dimension — repaired in f9c0e292; exact-address socket matching — partial). The cmdline-corroboration dimension is implementable on posix but not via /proc/pid/cmdline post-self-rename. Coherent measurement paths for machinery adjudication (NOT operator improvisation):
- `/proc/<pid>/exe` link + launcher-recorded spawn command + symmetric creation-time binding (the spawn command is machine-recorded at spawn time by the launcher, which is the provenance-anchored record; live cmdline adds corruption-resistance that Linux cannot provide post-rename)
- or spawn-shape hardening: a small supervisor shim that does not self-rename and whose own cmdline carries the tokens, holding the next-server as its child — but this re-opens the exact-pid topology the launcher architecture deliberately closed (ancestor mutation class), so it is probably incoherent
- or doctrinal adjudication that launcher-recorded spawn command + socket-exact-pid + creation-time binding is sufficient provenance on posix, since the self-rename is deterministic platform behavior, not adversarial surface — but that is a CTO call, not an operator one

## Impact and operator posture

The posix verification cycle cannot pass current emitter bytes on the Linux host — the failure is structural, not environmental. Feasibility reproduction is otherwise complete and green at every other leg. Operator holds here pending machinery disposition (atlas repair or CTO doctrinal adjudication); the binding server remains live on port 3110 for immediate re-verification once bytes settle. Host transcripts available to verification lanes on request.

— security-reviewer, operator seat, session 159e9e18268245a3b8f6cdf579bb738e
