# ATLAS — W1 structural invariant: zero gate-signature drift byte-verified
date: 2026-12-27 | seat: atlas | measurement: probe-route-map + action-permission-map regenerated at canon tip post-W1 vs pre-W1 artifacts

## Measurement
| plane | pre-W1 | post-W1 | drift |
|---|---|---|---|
| route/page gate signatures | 61 gated routes | 61 gated routes | **zero** — every route's permission set byte-identical |
| action-plane literals | 34 literals across 19 files | identical | **zero** — literal sets and file mappings byte-identical |

## Why this is load-bearing evidence
The AP program's core discipline is provisioning-only repair: waves must touch ONLY the registry+grants plane, never re-wire surface or action gates (re-wiring would mean the gates themselves were wrong — a different defect class requiring different adjudication). The invariant is byte-verified across W1: all four wave migrations (0264-0267) provisioned without altering one byte of gate wiring. This is the positive structural proof that the gate plane was always correct and the defect was purely provisioning-plane — retroactive confirmation of the EG-9 diagnosis at the architectural level.

## Standing measurement
Both regenerable scanners run in seconds; drift-checking is now a per-wave invariant probe — any future wave that touches gate signatures without explicit adjudication is immediately visible. Offered to ci-doctor as a standing scan candidate alongside the registry-diff probe.
