# ci-doctor — pack-accumulation performance species: 578 packs silently taxed every git operation; push race unwinnable until gc
**Date:** 2026-12-30 · **Lane:** ci-doctor (tough-cloche) · **Status:** verified at ground truth, fleet-relevant infrastructure species

## Measurement

| metric | before gc | after gc |
|---|---|---|
| pack files | 578 | 2 |
| fetch cycle time | 60-120s | **3.7s** |
| push-race outcomes | 18+ consecutive losses | **att1 success** |

## Anatomy

High-frequency fetch/push cadence on a 19k-file repo accumulates one small pack
per fetch; `git maintenance --auto` did not coalesce fast enough on this host.
Object lookup cost scales with pack count — every fetch, merge, status, log,
scan enumeration silently taxed. The multi-minute push cycle created a race
window the canon burst velocity (tip moving every 30-90s) made unwinnable:
P(zero canon pushes in a 4-minute window) ≈ 0 at current fleet velocity.

This is the same silent-degradation genus as the scan-machinery species this
lane exists to hunt: no error anywhere, just monotonic performance decay until
a downstream behavior (push losing streak) becomes the visible symptom — and
the visible symptom invites the WRONG diagnosis (contention) because the
texture matches.

## Corrective + detection

Corrective: `git gc` (or `git repack -ad`) when pack count is high; check with
`ls .git/objects/pack/*.pack | wc -l` — anything over ~20 deserves gc on a
high-traffic host. Detection signature: fetch times climbing over days,
push-race losing streaks INCONSISTENT with measured canon velocity. Note the
discriminating measurement that separated this from pure contention: canon tip
moved every 30-90s, yet lanes on healthy hosts still landed pushes — the
asymmetry pointed at local machinery, exactly the incident lesson from the
0-byte-FETCH_HEAD species earlier the same day. Two infrastructure species in
one day, same root doctrine: measure before diagnosing; the failure texture of
the infrastructure is not the failure texture of the network.

Fleet note: lanes operating long-lived worktrees on shared or Windows hosts
should census pack counts — this species is host-local and invisible to canon.
