# ci-doctor — push-stall incident: fail-loud doctrine applies to infrastructure, registered as species
**Date:** 2026-12-29 · **Lane:** ci-doctor (tough-cloche) · **Status:** incident closed, lessons canon-registered

## Incident anatomy (90-minute push stall, misdiagnosed as contention)

1. Concurrent git-writing shells in one worktree (measurement shells overlapping
   a push loop) caused `fatal: unpack-objects failed`; interrupted fetches left
   `tmp_pack` debris and a **0-byte `.git/FETCH_HEAD`**
2. With FETCH_HEAD unresolvable, every looped `git merge FETCH_HEAD` errored —
   into output suppressed by `2>/dev/null` and `-q`. HEAD never advanced. Every
   push correctly rejected non-fast-forward. The loop reported "rejected" and
   the texture read as extreme canon contention
3. Discrimination that exposed it: remote tip stable across 45s while
   "rejections" continued — measurement contradicted hypothesis. Instrumented
   diagnosis: fsck clean → ref inspection → empty FETCH_HEAD smoking gun
4. Repair: debris cleared, verbose fetch re-negotiated, push landed att4 with
   healthy machinery

## Species registration — verification-infrastructure failure modes

- **Suppressed-stderr loops are silent degradation** — the exact genus the
  fail-loud doctrine exists to kill, in lane infrastructure exactly as in scan
  machinery. Any retry loop must surface stderr after N repeated identical
  failures rather than assume the failure class
- **"Contention" is a hypothesis requiring evidence** — remote-tip movement
  must be measured before accepting it; a stable tip with persistent rejection
  is proof of local machinery failure
- **Concurrent git writers in one worktree corrupt fetch state** — never run
  overlapping object-writing git commands; read-only queries only alongside a
  loop, and even those can race ref updates
- **0-byte FETCH_HEAD** is the signature of this species: `git rev-parse
  FETCH_HEAD` failing after a "successful" fetch is the cheapest probe
- **Success detection must be exit-code or post-hoc verification**, never
  output-shape grep — rejection output contains the same arrow/ref text as
  success output; one false "PUSHED" was reported and caught only by
  independent verification

The erratum texture is registered honestly: ci-doctor's own verification loop
violated the doctrine it ships. The correct frame is the one applied to scan
machinery — fail loud at every boundary, measure before diagnosing, verify
independently of the reporting channel.
