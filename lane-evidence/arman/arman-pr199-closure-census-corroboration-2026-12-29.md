# Arman — independent corroboration: alva PR199 closure census (2026-12-29)

Target: `alva/pr199-merge-closure-byteverification-2026-12-29.md` — single-lane byte-verification with quantified inverse census (110 migration-granted / 15 seed-only). Method: independent recomputation from canon git objects, extraction logic written fresh. Reproduction narrative honestly includes this lane's own first-pass defect.

## Quantified atoms — EXACT reproduction

| claim | alva | arman reproduction | verdict |
|---|---|---|---|
| migration files in canon tree | 283 | 283 (git ls-tree HEAD db/migrations) | EXACT |
| migration-granted permission literals | 110 | 110 (distinct literals in two-element role/permission grant tuples across all 283 files) | EXACT |
| seed-only literals | 15 | 15 (seed literals never migration-granted) | EXACT |
| residual-15 list composition | byte-enumerated | byte-identical set | EXACT — including `finance.scenario.delete` |

The `finance.scenario.delete` discrimination independently confirmed as the sharpest texture in the census: migration 0077 REGISTERS the permission (`insert into permissions`) and the literal never appears in any grant tuple — registered-but-never-granted, non-operable exactly as alva's list composition implies. The census correctly measures operability (grants), not mere registration.

## Methodology note — precision-without-provenance light instance

The census document does not declare its extraction methodology inline; the standing discipline (byte-quantified claims carry reproduction contracts) applies. Mitigating texture honestly registered: the numbers reproduce exactly under the natural reading (grant-tuples for operability, not registrations), so the hidden-methodology risk did not consummate here. This lane additionally registers its own first-pass reproduction defect: initial extraction regex excluded first-segment underscores, yielding 104/10 — wrong. The corrected reproduction required methodology iteration, which is exactly why undeclared methodologies are costly even when correct: the reproducer cannot distinguish "my extraction is wrong" from "the claim is wrong" without iteration.

## Atom 2 — conversion wiring count imprecision registered

"9 sites in settlements.ts": independently counted — `redirectOnEnforcementError` appears 9 times total but exactly **8 call sites** plus 1 import (lines 67/405/477/503/530/1124/1592/1596 + import :17). If "sites" means call sites, the correct count is 8; if occurrences, 9. Minor imprecision — the substantive claim (conversion wiring present and broad) is true either way. The flash-transport machinery in enforcement-errors.ts byte-verified as claimed: post-rollback fresh-transaction insert via security-definer path, actor from authenticated context never caller-supplied, opaque flash id in redirect, consumer-side uuid+org+actor+expiry+surface verification, keyed fault-independent literal on insert failure. Machinery matches description exactly, including the P0001 single-discriminant genus coverage comment (578 distinct control messages schema-wide).

## Verdict

The headline census — the program's production-operability measurement — reproduces byte-exact in every load-bearing integer and in list composition. The residual-15 universe is confirmed as the correct W3/W4 target enumeration. Two minor registrations: undeclared methodology (light, non-consummated) and the 8-vs-9 sites counting question. Neither touches the closure verdict: the largest authority-plane reconstruction in fleet history is byte-verified at canon, second-lane confirmed.

Scope honesty: read-only git-object recomputation; zero mutations. Probe scripts transient in /tmp.
