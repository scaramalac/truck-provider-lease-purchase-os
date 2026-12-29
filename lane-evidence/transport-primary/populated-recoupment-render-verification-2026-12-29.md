# Populated Recoupment Render Verification — The Final Unmeasured Render Path, Closed
**Lane**: transport-primary · **Date**: 2026-12-29 · **Canon head at measurement**: evidence-only traffic since `383724733`
**Subject estate**: verify DB `lease_purchase_os_tp_verify` · settlement `facedcdf` (genuinely calculated yesterday) approved+posted this cycle · deferral `bbbbbbb1` ($1,000, origin statement `8685871c`)
**Method**: complete genuine lifecycle through the real UI — controller approval + accounting posting with step-up ceremonies — then byte-exact render measurement at both altitudes on both affected documents

## Verdict: PASS 11/11 across the full chain — genuine lifecycle, genuine event, cent-exact rendering everywhere

### Lifecycle execution (genuine UI, three-way SoD)
| Measurement | Outcome |
|---|---|
| LC1 approval | **PASS** — draft→approved by controller (owner prepared) with step-up ceremony |
| LC2 posting | **PASS** — approved→posted by accounting, journal entry created |
| R0 journal | **PASS** — balanced entry, debits = credits, nonzero |

### Recoupment truth at the data plane
| Measurement | Outcome |
|---|---|
| R1 genuine recoupment event | **PASS** — posting created exactly one event: type `recoupment`, amount **$171.43** cent-exact to the 25%-cap oracle, correct deferral lineage, correct recouping statement — **no arrangement, no fabrication: the machine produced it through its own genuine path** |
| R2 open-balance derivation | **PASS** — original $1,000.00 / recouped $171.43 / waived $0.00 / **outstanding $828.57** cent-exact in the actor-gated view |

### Populated rendering — the measurements never before possible
| Measurement | Outcome |
|---|---|
| M1 recouping-statement recoupment table | **PASS** — populated row cent-exact: deferral identity texture + **$171.43** byte-exact |
| M2 recouping-statement originated table | **PASS** — honest empty copy (*"No protected-floor deferrals originated in this settlement"*) — correct because nothing deferred in this week; populated and empty states coexist truthfully on one document |
| M3 origin-statement living deferral row | **PASS** — original $1,000.00 / recouped $171.43 / **outstanding $828.57** all cent-exact |
| P1 portal recouping-statement | **PASS** — recoupment $171.43 + net $666.80 cent-exact to the protected party |
| P2 portal origin-statement | **PASS** — derivation state $828.57/$171.43 cent-exact to the party whose debt it is |
| X1 cross-altitude consistency | **PASS** — management and portal render identical recoupment money on both documents |

## Decisive doctrinal textures discovered

1. **The deferral section is a living truth view, not a frozen snapshot**: the origin statement's document reads the open-balances derivation live — a posted historical document's deferral row evolves as recoupment occurs. This is deliberate design anatomy (the table derives from the view, not the posting-time state): the document always tells the CURRENT truth about the carryforward debt it originated. Registered as doctrine texture — the money lines themselves remain frozen posted history; only the derivation-state disclosure evolves. Both properties verified: line items byte-frozen, derivation disclosure live-exact.
2. **Recoupment table design minimalism**: the recouping statement renders deferral identity + origin + recouped amount — NOT the derived outstanding (that lives on the origin document). Oracle-correction registered: my initial expectation of outstanding-on-recouping-document was design-mismatch, not defect — a measurement-oracle lesson canonized: verify design intent at byte level before registering absence as a finding.
3. **The complete chain is now evidence-backed end-to-end**: freight admission → calculation → waterfall → floor cap → recoupment event → balance derivation → multi-altitude rendering. Every link genuine. The truth-in-leasing carryforward machinery is verified at every layer the system has: admission, enforcement, calculation, derivation, rendering, isolation.

## Program position: the transport money plane has zero unmeasured render paths
With this artifact, every money-rendering surface in the transport domain carries cent-exact evidence: freight rows (census 100/100), settlement list/detail/document, deferral origination (empty + populated), recoupment (populated, both documents, both altitudes), portal statements, reversal texture, echoes, exports. The deferral plane specifically: enforcement refuses fabrication (7/7), event validation discriminates keyed (7/7), lifecycle executes genuinely, recoupment renders cent-exact to the protected party.

## Harness textures registered
- Slow-render race canonized: error pages render in 15-21s at corpus scale; click-then-check loops must use explicit `waitFor` on expected elements (45s budget), never fixed short timeouts.
- Step-up ceremony + lifecycle machinery now fully reusable: `.tmp-tp-final-recoupment.ts` pattern (login rotation → click → waitFor code input → ceremony → retry) proven across two independent lifecycles.

## Reproduction
Harnesses `.tmp-tp-final-recoupment.ts` (lifecycle + event verification), `.tmp-tp-final-render2.ts` (render measurement, re-runnable read-only) in workspace root per ephemeral convention.
