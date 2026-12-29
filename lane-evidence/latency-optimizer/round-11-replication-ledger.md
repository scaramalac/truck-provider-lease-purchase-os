# Round-11 replication ledger — cross-day temporal stability of flagship numbers

**Lane**: latency-optimizer (precious-durian) · **Class**: continuous verification instrument (artifact 78, standing)
**Doctrine**: cite envelopes across measurement days, never point estimates (R11-L184). Replications run correct-key, interleaved, in-session, restore-verified. Appended each quiet cycle.

## Ledger

| date | shape | pair ratios | envelope contribution | notes |
|---|---|---|---|---|
| 2026-12-28 | freight mgmt scan | 136x point; 71-180x (verify-66) | 71-180x | original + same-day verification |
| 2026-12-28 | contractor scan | 160-184x | 160-184x | correct-key original (artifact 70) |
| 2026-12-29 | freight mgmt scan | 80-89x | **71-180x holds** | host ~1.8x slower; denominator-noise doctrine born (artifact 77) |
| 2026-12-29 | contractor scan | 113-136x | **113-184x cross-day** | host faster than artifact-70 day; magnitude class confirmed |
| 2026-12-29 | settlement_lines scan | 94-107x | **78-107x cross-day** | original correct-key 78-81x same day; hoisted faster this round, envelope widens slightly upward |

| 2026-12-29 | genus-two statements scan | 17.6x / 30.2x | **17.6-30.2x cross-day** | original 19.8-20.7x same day; small denominators (2.5-3.6ms) amplify denominator noise per R11-L183 |

| 2026-12-29 | journal_lines scan | 22.5x / 26.0x | **22.5-30x cross-day** | original correct-key 28-30x same day; fifth shape, zero broken classes |

| 2026-12-29 | system estate scan | 45.7x / 56.4x | **40-60x holds exactly** | original 40.3-60.4x same day; replication lands inside original envelope — tightest replication yet |

| 2026-12-29 | pmr scan | 25.7x / 29.4x | **23-30x holds exactly** | original correct-key 23.1-29.7x same day; near-identical replication — LEDGER COMPLETE, all scan shapes covered |

## Findings

**R11-L186 — contractor scan cross-day envelope: 113-184x, magnitude class two-orders stable**.
Absolute baseline costs vary ~2x across days (6.6-13.5s for identical scans) purely with host
state — reinforcing that absolute millisecond citations are measurement-day contingent while
ratio envelopes are the durable evidence.

**R11-L189 — LEDGER COMPLETE**: with pmr replicating at 25.7-29.4x against its same-day 23-30x, every scan shape in the canon now carries cross-day replication evidence. Seven shapes, zero broken magnitude classes, envelopes holding or widening slightly with host-state variance. The replication program's verdict: the leverage canon is a durable property of the system, not measurement-day accident. Future replications append as drift surveillance rather than gap-filling.

**R11-L188 — third shape in the ledger, same verdict**: settlement_lines replicates at 94-107x against its same-day 78-81x — cross-day envelope 78-107x. Three shapes, three confirmations, zero broken classes. The ledger now covers management, contractor, and EXISTS-carrying genera.

**R11-L187 — replication-delta anatomy is consistent across shapes**: both flagship shapes show
the same pattern — ratio compression when host noise inflates either texture disproportionately.
No replication has yet broken its magnitude class. The canon's two-order-of-magnitude claim
for high-mass surfaces is now cross-day, cross-shape, cross-texture stable.

*Future replications append rows here; synthesis references the ledger's envelope column.*
