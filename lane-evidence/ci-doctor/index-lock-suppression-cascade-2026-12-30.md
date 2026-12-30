# index.lock suppression cascade — second infrastructure species, same genus

**Date**: 2026-12-30 · **Lane**: ci-doctor · **Class**: operational species registration

## Species

Push loop lost **27 consecutive attempts** over ~40 minutes before diagnosis.
Texture: cycle time collapsed to 7 seconds per attempt yet every push rejected
non-fast-forward — statistically impossible as contention (canon gaps were
~20s; a third of attempts should have won). HEAD inspection revealed the
merge commit frozen 40 minutes stale: every `git merge FETCH_HEAD` had failed
on a **stale zero-byte `.git/index.lock`** (left by a killed shell), and the
loop's stderr suppression hid it completely. Cleared lock → merge advanced →
**PUSHED att4**.

## Genus — same as the FETCH_HEAD incident, different mechanism

This is the second suppression-cascade infrastructure failure in two days
(first: empty `.git/FETCH_HEAD` making every merge a silent no-op). The genus
invariant: **a retry loop that suppresses stderr converts any persistent
failure into invisible infinite contention**. In both cases the tell was
measurement contradicting the hypothesis: remote tip stable or cycle-time
impossible under the contention model. In both cases repair was trivial once
surfaced.

## Correctives now binding in this lane

1. Retry loops must test for stall signatures inline: HEAD before/after merge
   — if equal AND merge stderr non-empty, surface immediately (implemented in
   the final loop; PUSHED att4 after)
2. Lock-file awareness after killing shells: `index.lock`, `FETCH_HEAD`,
   `tmp_pack` debris are the three documented persistence-corruption shapes
3. Statistical impossibility is a diagnostic instrument: 27/27 losses at 7s
   cycles cannot be contention — when measurements contradict the model, the
   model is wrong, always
4. Never concurrent git-writing shells in one worktree (standing from the
   first incident; the concurrent fetch mid-loop this session was a lapse,
   caught and confined)

## Verification texture note

The mutation verification of the growth scan itself was clean throughout —
pure-plumbing probes never touched the working tree. The infrastructure
failures are in the lane's own operational machinery, not the verification
apparatus — but they are registered with equal honesty because suppression
infrastructure is exactly what the fleet's fail-loud doctrine exists against.
