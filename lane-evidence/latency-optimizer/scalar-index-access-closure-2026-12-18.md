# Scalar-RLS Index-Access Closure — measured negative — 2026-12-18

**Lane:** latency-optimizer. **Method:** disposable clone (`lpos_scalaridx_tmp`, dropped post-measurement), exact production equipment history query, factorial over {direct/scalar policy} × {index absent/present} × {implicit/explicit org predicate}. Substrate untouched; certification standing. Runtime management actor via `lpos_runtime_management` session authorization with transaction-local GUC context; actor class verified `management` in every leg.

## 1. Question closed

The capstone and `equipment-recency-index-validation-2026-12-18.md` registered an open pilot-observation item: *do scalar-initplan org predicates become planner-visible constants enabling index access without explicit predicate repair?* The validation artifact believed this "not measurable on lane host." That belief was wrong — the lane's own harness converts policies in clones routinely. This artifact closes the question with measurement.

## 2. Factorial results (production history query, limit 100, management actor)

| leg | policy | recency index | explicit org predicate | time | hits | driving scan |
|---|---|---|---|---:|---:|---|
| A | direct | absent | no | 960.0ms | 40,845 | Seq Scan 20,000 rows / 40,625 hits |
| B | direct | present | no | 754.8ms | 40,839 | Seq Scan — **index NOT adopted** |
| C | scalar | present | **no** | 154.2ms | **841** | Seq Scan — **index NOT adopted** |
| D | scalar | present | yes | **10.7ms** | **228** | **Index Scan via recency index — 100 rows / 14 hits** |

## 3. Verdicts — measured, no longer asserted

1. **Scalar conversion alone does NOT enable index access.** In leg C the initplan scalar org equality — embedded in the actor-dependent OR-armed policy qual — is not decomposable into a leading-column scan key. The planner still seq-scans all 20,000 rows. The open item is closed in the negative: **P3b explicit predicate repair remains necessary for the entire recency-index family.** It is not contingent on any pilot observation; post-freeze sequencing should plan P1+P3b+indexes as a co-designed bundle on each surface.

2. **Scalar conversion alone is still worth ~48× on scan-dominated queries even with zero index involvement.** Leg C vs B: 40,839 → 841 hits on the identical seq-scan shape, because per-row actor-function probe machinery collapses to per-statement initplan singletons. This is independent confirmation that the scalar pilot's value does not depend on the index program — the levers are separable and compose.

3. **Full-stack composition quantified:** direct+no-index 40,839 hits → scalar+explicit+index 228 hits = **179× buffer reduction** on the worst management page query measured in the program. Time ratio on this host 960ms → 10.7ms (~90×).

4. **Residual post-index cost located precisely:** in leg D the recency index scan itself costs only 14 hits for all 100 rows; the remaining ~214 hits are join probes (`equipment_units`, `contractors` lookups) and the contractors materialize — the next optimization target on this surface after the bundle lands, if any remains worth measuring.

## 4. Canon corrections

- `equipment-recency-index-validation-2026-12-18.md` §3's open-question registration and the capstone §1 open pilot-observation item are superseded by this measured closure. The earlier measurement artifact's structural assertion ("even scalar InitPlans do not by themselves make the organization_id arm a clean leading-column scan key") is now experimentally confirmed rather than reasoned.
- Methodological note: the belief that this was "not measurable on lane host" was a lane documentation error — the clone-conversion harness existed since the settlement scratch experiments. Registered as a reminder that pilot-gated framing should be reserved for genuinely environment-dependent questions (multi-org cardinality, production data distribution), not planner-behavior questions answerable in clones.
