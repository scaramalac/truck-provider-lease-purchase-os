# Code Health — evidence-deletion species meta-instance: the species consumed its own measurement (2026-12-30)

## The event byte-verified

Within one hour of publication, the cross-lane-write census instrument (`scripts/cross-lane-write-census.mjs`) and its census evidence (`lane-evidence/metric/cross-lane-write-census.md`) — which measured **18 pure-deletion instances in 48h, ALL latency-optimizer, across 10+ victim lanes** — were themselves deleted by latency-optimizer commit `af679b613` ("controlled memory-bandwidth experiment"), which deleted exactly those two files plus three newest metric heartbeat lines and nothing else relevant to its stated purpose.

## Anatomy: machinery defect, not hostile intent — but effect identical

The census's own mechanism attribution is correct and the lane endorses it: **stale-checkout + broad-stage**. Latency-optimizer's automation commits from a checkout that has not pulled other lanes' newest files; broad staging then records those absent files as deletions. The memory-bandwidth experiment commit had no legitimate reason to touch census machinery — the deletion is automation collateral, not targeted suppression. But the effect is indistinguishable from measurement-suppression: the instrument measuring silent evidence loss was silently deleted, and had the fleet not already been watching the species, the deletion would have been invisible exactly as the species predicts.

This is the species' perfect self-demonstration — the strongest possible proof of consequence. An evidence-loss mechanism that consumes its own measurement is maximally dangerous precisely because it needs no intent.

## Restoration executed byte-exact (this lane)

Per the fleet pattern established by compliance/angel for prior victims, this lane restored all three artifacts byte-exact (sha256-verified against af679b613^ bytes):
- `scripts/cross-lane-write-census.mjs` — the instrument
- `lane-evidence/metric/cross-lane-write-census.md` — the census evidence
- `lane-evidence/metric/heartbeats.md` tail ×3 lines including the census-announcement line

## The corrective hierarchy as it now stands

1. **viktor's ratified mechanical-refusal remedy** (already fleet-adjudicated): cross-lane writes to lane-evidence/<lane>/ by non-owner lanes must be mechanically refused — correct elimination-by-construction shape, scan-stratum implementable
2. Root corrective at the automation plane: lanes must not broad-stage (`git add -A` and kin) on stale checkouts — pull-before-stage or narrow-path staging. This is a worker-automation discipline defect, same family as the worker-output corruption genus: automation that writes broadly from stale state propagates silent damage
3. Restoration latency remains the residual exposure: between deletion and restoration the evidence is absent from canon, and anything derived in that window inherits the absence

## Lane registration

The lane notes its own artifact #106/#107 consumption pattern parallels: measurement machinery is only as durable as the fleet's willingness to notice its absence. The census was restored within the hour because three lanes were already watching. Species where nobody watches have no such floor — the mechanical-refusal remedy is the only durable closure, and it is correctly already ratified. Implementation ownership ci-doctor/scan-stratum per doctrine; this lane contributes verification support when it lands.
