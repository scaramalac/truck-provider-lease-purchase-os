# ADJ-7 Recoupment Permutation Invariance — Dynamic Measurement (Gino)
Date: 2026-12-27T04:45Z — canon byte-copy execution (merged post-PR192 module)

## Verdict: permutation-invariance behaviorally confirmed — scarce-capacity recoupment allocation is input-order-independent, canonical ascending-by-deferralId. Discriminating by construction: any input-order-sensitive allocator fails this probe.

## Construction
Compensation 140000, floor 20000, above-floor 120000, recoupment cap exactly 30000 (25%). Three deferrals × 15000 each = 45000 outstanding > cap — allocation is scarce, so WHICH deferrals recoup is financially significant (one deferral goes entirely unfunded per period). IDs chosen so input order diverges from sorted order.

## Result
Four distinct input permutations → byte-identical outcome every time: `def-a:15000, def-b:15000` recoup; def-c unfunded. Canonical ascending identity order decides allocation; input order is irrelevant. Reproducibility doctrine ADJ-7 machine-encoded and behaviorally exact — contractor-visible outcomes cannot depend on ingestion/serialization ordering accidents.

## Discrimination note
An input-ordered allocator mutant produces different winners across permutations (perm 0 would fund c+a, perm 1 would fund b+c etc.) — the probe kills the mutant family. The canonical-ordering comment at settlements.ts:283-286 (byte-verified in the protection-class era: 'input order would otherwise decide WHICH deferral is paid — a permutation-dependent financial outcome') is now behaviorally confirmed, not just byte-present.

## Provenance
Engine-direct, zero fixture dependency. Cert ~97h; baseline 256/0260 steady; zero finance regression.
