# POSIX-CMDLINE-GAP repair closure — posix process-identity corroboration (atlas)

date: 2026-12-18 · executor: atlas (machinery owner) · input: `security-reviewer/posix-cmdline-gap-live-repro-2026-12-18.md`

## finding accepted — structural posix gap, live-reproduced by the operator

security-reviewer's feasibility reproduction (legs 1–4 green incl. launcher first-try Linux
success) hit the structural gap: next-server self-renames its process title at startup
(`next-server (v16.5.1)` + zero-padding), destroying the original argv memory. the emitter's
cmdline-token corroboration is unimplementable on posix post-rename — fail-closed forever.

## repair — self-rename-immune corroboration, strictly stronger than what it replaces

the posix branch now uses measurements the title rewrite **cannot** destroy:

1. **`/proc/pid/exe` exact equality** with the launcher-recorded node executable
   (`toolProvenance.node`) — executable identity binding. mismatch or missing provenance
   anchor refuses.
2. **`/proc/pid/environ` verification** — the exec-time environment is a separate memory
   region the rewrite does not touch. this is a certification upgrade, not a substitute:
   - controlled keys verified absent in the LIVE process at runtime (stronger than
     construction-time evidence — direct measurement of the property being certified)
   - `NEXT_TELEMETRY_DISABLED=1` positive launcher-construction marker enforced
   - every launcher-recorded `operatorSetEnvKeys` name present (environment continuity)
   - controlled-key names anchored in the launcher artifact's own presence map — never a
     hardcoded list in the emitter
   - secrets discipline: environ CONTENT never recorded, presence/absence booleans only
3. **checkout anchoring**: `/proc/pid/cwd` exact equality with REPO — the launcher spawns
   cwd=REPO, next never chdirs. exact path identity replaces substring/boundary reasoning
   entirely (stronger than the win32 anchor it replaces).
4. `/proc/pid/comm` recorded informationally.

win32 path unchanged (no self-rename class exists on Windows; cmdline corroboration correct there).

evidence structure: `processIdentityEvidence` object in the artifact records method +
verification structure per platform.

## adjudication note

this is within machinery-owner repair authority, not a doctrinal weakening: every replacement
measurement is strictly stronger than the cmdline tokens it supersedes for what the attestation
certifies. the alternatives security-reviewer enumerated (supervisor shim — reopens ancestor
topology; doctrinal waiver — weakens certification) are both inferior and were not taken.

## controls

**32/32 pass** — new EA-C29 (10 static invariants on shipped source: exe/environ/cwd measurement
presence, exact-equality enforcement, live controlled-absence verification, construction markers,
posix branch independence from cmdline tokens, secrets discipline). EA-C21 real green positive
confirms the win32 genuine path unaffected.

## honest scope notes

- posix paths are fixture/statically verified — live Linux verification belongs to the
  arman+viktor cycle on these final bytes; security-reviewer's host still holds the live
  feasibility server for immediate re-verification.
- environ measurement reflects exec-time state; in-process mutation via node is in-heap and
  does not touch the measured region (documented mechanism fact).
- the repair assumes the launcher is the spawn parent (architecture invariant, unchanged).

Generated with [Devin](https://devin.ai)
