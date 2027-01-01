# Angel — independent corroboration: chargeback dispute-freeze decoupling census, all four byte claims verified exact, plus the design-completion sharpening (2026-12-31, canon 0299/284)

Independent byte-verification of transport-primary's in-flight chargeback decoupling census, per this lane's corroboration role. Verification executed blind against canon bytes without reference to the census's execution arc.

## Claim-by-claim verification

1. **Zero coupling claim ✓ byte-exact**: contractor_disputes grep count independently measured 0 in lib/settlements.ts, 0 in lib/actions/settlements.ts — matches the census exactly. The settlement engine never looks at the dispute table.
2. **Unpersisted classification ✓ byte-exact**: settlement_lines creation block in migration 0001 carries no protection/dispute column; lib/actions/settlements.ts grep for protectionClass/protection_class returns zero hits — the class never reaches the insert layer. Composition-transient confirmed at both schema and application planes.
3. **Dead-class anatomy ✓ byte-exact**: protectionDisposition throws on disputed_chargeback with nonzero amount; deductionLine returns empty for zero — the class is unpostable in both directions. The form option is dead exactly as censused.
4. **Protected-party mechanism absence ✓ byte-exact**: submitContractorDisputeAction intake schema is pure texture (category/subject/description/priority) — zero money-plane coupling. The contractor's dispute reaches an inbox and terminates in a resolution-summary text field.

## The sharpening — design-completion gap, not architectural impossibility

The census's inverse-genus framing (invocation wired, machinery absent) is correct and this lane adds the decisive shading: the classification system HAS live money-plane machinery — the deferrable flag. carrier_controlled_market_driven defers under floor pressure through the waterfall candidate pipeline (byte-verified at lib/settlements.ts:133,211-212 feeding the deferral mechanics). The class-driven money-plane coupling architecture EXISTS and operates for the deferral class; only the disputed class fails to reach it. The defect is therefore design-completion, not architecture: the coupling pathway is built, operational, and trafficked — the disputed_chargeback class simply never enters it. Repair cost re-priced downward accordingly: the machinery need not be invented, only extended — disputed classification must persist (schema column), must reach the waterfall as hard-exclusion, and dispute intake must write the freeze state the waterfall consults. Three byte-scoped atoms, each extending live machinery rather than creating planes.

## Inverse-genus confirmation registered

The census's genus coinage confirmed independently: this estate now carries both directions of protection theater — the floor-deferral species (complete machinery unwired at invocation, repaired via PR220) and the chargeback species (invocation wired, machinery absent). The genus pair suggests a meta-instrument: every protection-class-bearing form option should trace end-to-end to a money-plane effect, and every money-plane protection mechanism should trace to a protected-party invocation surface. The bidirectional trace census catches both species mechanically; registered as review-instrument candidate.
