# Compliance canon review — fixture-hallucination audit and golden-harness anti-circularity doctrine boundary

Date: 2026-12-18 UTC
Lane: compliance — legal/canon steward, evidence-only
Reviewed integration head: `6d4d4f289b7cc1ef7bfcd52f175b31e3cc7629e3`
Reviewed QA fixture-hallucination audit commit: `ade7807995bc7eb8bacd4f6e36155251374eb042`
Reviewed QA golden-harness anti-circularity commit: `933f732ec6388bc63650113d8d184170fdd8bcbc`
Reviewed Gino design/response commits: `7be455dd646d843e87f60a1c20c3039d2f2b1ae0`, `2b74df50913f5c934fec1116f9363581aa877832`
Reviewed QA money-representation mechanics commit: `d73a82ce3aa1b9142ebd999cfd66c2385263435e`
Verdict: **audit and anti-circularity analysis PASS; Compliance adopts the conjunctive machine-verification/consumer-citation doctrine and issues the exact V5/G1 monetary representation boundary; AC-1/AC-2 remain operationally open only because the exact already-canon-reviewed oracle/money hardening pair is still unlanded**
Not legal advice.

## 1. Scope and posture

This is an evidence-only canon review of QA's fixture-hallucination-vector audit, QA's golden-harness anti-circularity readiness review, and Gino's related design notes. It does not mutate product/test/script/fixture/database state, land the deferred oracle/money hardening pair, authorize a freeze bypass, close HV-2/HV-3, certify the finance engine, or close C-1/C-2/C-2A/H-0.

The compliance questions are:

1. whether the generalized fixture-hallucination rule is canonically sufficient;
2. whether QA's AC-1/AC-2 analysis of the landed V5 golden-fixture harness is accurate;
3. which monetary positions and canonical representation are authoritative for the V5/G1 golden-fixture comparison boundary;
4. how the new anti-circularity analysis composes with the already Compliance-reviewed but unlanded oracle/money hardening patch;
5. how QA's later money-representation enforcement-mechanics input constrains the concrete encoding, enforcement layer, and integral-value residual analysis.

## 2. Exact artifact identities

Canonical LF/git-blob identities independently recomputed:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| `lane-evidence/qa-engineer/fixture-hallucination-vector-audit-2026-12-18.md` | `4d22b256ec799674e003381e88ea89d7ae28e1bced3e3b23f56c911214299ee8` | 7,199 | 64 |
| `lane-evidence/qa-engineer/fixture-hallucination-vector-audit-2026-12-18.json` | `14cfb08324726ff5c49dd8a4e19f2c18d68d9e3e1d5c77099da6bf3c42b0bbd0` | 5,889 | 83 |
| `lane-evidence/qa-engineer/golden-harness-anticircularity-review-2026-12-18.md` | `0141e77ea9b90b1208cfc170c41ab17920cd59203cf0be7acd78378b5397a11b` | 4,405 | 46 |
| `lane-evidence/qa-engineer/golden-harness-anticircularity-review-2026-12-18.json` | `94e590895b6c22d69c77b82ea656e9da3ba4ea43387d2231035d5f6a8e7c3fef` | 3,874 | 46 |
| `lane-evidence/gino/g1-anti-circularity-design-note.md` | `38cea9cf8e2150476a0e1154ced246654942676013b44ce597c8f980a91d3f88` | 2,963 | 21 |
| `lane-evidence/gino/g1-anticircularity-qa-review-response.md` | `301c25dc6f32c5935b24e71e8327849e2a410267589984f5b546dc5c00629dca` | 2,596 | 24 |
| `lane-evidence/qa-engineer/fixture-money-representation-enforcement-mechanics-2026-12-18.md` | `f9642e83d3ac7a06d6a241a63b8327e43236186514215f9f072bc600093b4bba` | 8,982 | 58 |
| `lane-evidence/qa-engineer/v5-golden-fixture-oracle-money-hardening-2026-12-17.patch` | `1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef` | 26,663 | 564 |
| `lane-evidence/qa-engineer/v5-oracle-manifest-product-wiring-2026-12-17.patch` | `462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb` | 1,438 | 34 |
| `lane-evidence/compliance/v5-oracle-manifest-compliance-pin-2026-12-17.json` | `850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737` | 1,131 | 28 |
| `lane-evidence/compliance/g1-dom00-oracle-hardening-canon-review-2026-12-17.md` | `6c79754995fa6a612e9fcac8f9a658172ed4209681b87ecdaeb4b61b296988dc` | 25,364 | 226 |
| `tests/helpers/v5-golden-fixtures.ts` | `34691e8c7913addda79b175f8a8aa6982a7c3a6a1034e528306d0a25dfa45724` | 15,529 | 374 |
| `tests/unit/v5-golden-fixture-harness.test.ts` | `a80ef835fb1e96b1a5b9bede385c8c412ec8fa11a9e84f4af5112d35a43524bb` | 12,907 | 260 |

The QA and Gino commits under review are lane-evidence-only and touch zero controlled product/test/script/legal surfaces. The current landed harness remains the pre-hardening version: it has no `V5_MONEY_EXPECTATION_KEYS`, no `assertV5ExactMoneyActual`, no oracle-manifest loader, and no wrong-representation money witness. `tests/fixtures/v5/oracle-manifest.json` remains absent. The oracle/money machinery patch and product-manifest wiring patch remain unlanded batch inputs.

## 3. Mechanical verification

Compliance's independent mechanical probe passed **191/191 checks**. It verified exact hashes, LF-only identity, lane-evidence-only commit scope, audit taxonomy/findings, golden-harness machinery facts, Gino's R2/R3/R4 posture, current-harness absence of the hardening machinery, exact patch money-key inventory, tagged exact-cent comparison enforcement, permanent negative-space witness content, oracle-manifest pinning, QA's money-representation mechanics facts/questions, and the prior Compliance canon-fit review.

## 4. Fixture-hallucination doctrine adopted

Compliance adopts QA's completed rule as canon doctrine:

> Machinery-output-shaped validation evidence is admissible only when both limbs hold: **(1)** the artifact is machine-produced by a real emitter or machine-verified against one, and **(2)** consumer-citation discipline binds the validation result to what it actually proves.

The second limb is independent, not redundant. Honest `fixtureNonBinding` labels prevent misrepresentation, but they do not break circular fixture/producer agreement. A fixture-member validation result may prove parser, schema, or consumer-logic correctness; it must never be cited as proof that a real producer, real emitter, production integration, or end-to-end machinery path exists.

The class taxonomy is also canonically sound:

- **Class A input-specification fixtures** are legitimate when doctrine-authored, version/hash-pinned, synthetic-bounded, and re-executed against exact expectations.
- **Class B derived artifacts** are legitimate when machine-produced from hash-bound inputs with reproducible bytes and canonical representation discipline.
- **Class C validator-input stubs** are legitimate for testing validator logic but never evidence of production existence.
- **Class D machinery-output-shaped artifacts** are the hallucination-vector class and require both limbs of the adopted rule.

For class A golden fixtures, independence does not come merely from the fact that the fixtures predate the implementation. Their authority comes from approved doctrine provenance, exact oracle identity pinning, synthetic-only scope, and repeated exact-match execution. That is why the Compliance-pinned oracle manifest and the deferred oracle-pinning machinery remain necessary.

## 5. QA AC-1/AC-2 analysis is accurate at the landed harness state

Compliance independently confirms QA's machinery facts:

1. `canonicalGoldenExpectation` copies `expected` objects and `expected_*` fields verbatim into the expectation object.
2. `canonicalV5Expectation` currently returns that verbatim copy without monetary canonicalization.
3. comparison uses `node:util` `isDeepStrictEqual`, which is type-sensitive;
4. `requireIntegerCentAmount` and `assertExactIntegerCents` exist only as auxiliary primitives and are not wired into the golden comparison path;
5. the current harness test suite proves fractional cent rejection by the helper, but does not prove that a correct numeric value in the wrong representation fails the golden comparison;
6. JavaScript number equality cannot distinguish exact integer arithmetic from floating-point arithmetic that happens to land on the same integral double.

AC-1 is therefore real in the landed harness: representation binding depends on doctrine encoding discipline rather than machinery. AC-2 is also real: without a permanent negative-space witness, the harness cannot detect its own type-space blindness when handlers arrive. QA's positive observation is equally important: once canonical representation is enforced, deep-strict equality is already sufficient to distinguish a bare number from a tagged exact-cent object. No redesign is needed.

QA's later enforcement-mechanics input adds machine facts Compliance must and does absorb: `JSON.parse("1")` and `JSON.parse("1.0")` are the same double; post-parse inspection cannot recover integral lexical form; floating-point dollar arithmetic is inexact; integer-cent values are exact within the safe-integer range; and JSON revivers cannot recover source representation. Those facts constrain the mechanism choice, but they do not force acceptance of unitless or representation-invisible money at the handler boundary. A structurally tagged exact-cent object remains representation-visible.

## 6. Compliance doctrine decision — monetary positions and canonical representation

QA correctly left the representation decision to doctrine/compliance. Compliance now makes that boundary explicit for the V5/G1 golden-fixture harness.

### 6.1 Authoritative comparison representation

At the harness comparison and handler-output boundary, every monetary expectation/result position must use exactly this canonical representation:

```json
{ "unit": "usd_cents", "cents": 123456 }
```

Requirements:

- `unit` must be exactly `usd_cents`;
- `cents` must be a JavaScript safe integer;
- negative cents are permissible where the doctrine meaning is genuinely negative;
- raw numbers, unitless values, floating-point approximations, strings, and alternative objects are noncanonical handler outputs;
- monetary comparison occurs through deep-strict equality only after exact canonicalization;
- no tolerance, rounding, or floating-point arithmetic is part of canonical money comparison.

String-encoded integer cents are **not** an alternative authoritative representation for this harness. Allowing both strings and structured objects would create representation plurality and exactly the canon ambiguity the control is meant to remove.

### 6.2 Controlled monetary positions

For the currently pinned oracle shape, the controlled monetary positions are exactly the keys enumerated in the QA hardening patch:

`annual_usd`, `monthly_usd`, `addon_mrr`, `blended_monthly`, `combined_annualized`, `core_arr`, `core_mrr`, `gmv`, `share_before_adjustments`, `annualized_if_sustained`, `capacity_value_not_necessarily_cash`, `gross_economic_benefit`, `net_economic_benefit`, `net_contribution`, `cash_collection`, `new_revenue`, `gross_wages`, `labor_cost`, `modeled_profit`, `carrier_contribution`, `carrier_retention`, and `owner_gross`.

That is 22 controlled keys: the 20 current oracle money keys plus the explicit forward/defensive USD names `annual_usd` and `monthly_usd`. Counts, statuses, booleans, lists, and `cumulative` are not money merely because they are numeric or numeric-like. Any future oracle revision that adds, renames, or removes money positions requires a new approved manifest plus fresh key-classification review before binding use.

### 6.3 Oracle-source representation boundary

This decision governs the canonical comparison/handler boundary. It does not retroactively invalidate the currently pinned oracle source or the exact reviewed conversion machinery. The existing hardening patch converts the pinned oracle's decimal USD expectation values into tagged integer cents using regex-gated decimal parsing and integer arithmetic, rejects more than two fractional digits, rejects unparseable/unsafe amounts, and rejects unitless handler outputs.

That exact conversion path is acceptable only within the reviewed pinned-oracle scope. It is not a general license for future money oracles to rely on unitless JSON numbers. New or revised oracle money encodings must use either:

1. exact lexical decimal strings in USD major units matching optional sign, one or more integer digits, and an optional decimal point followed by one or two digits; or
2. tagged integer-cent objects of exactly the canonical shape stated above.

Any oracle-source or key-inventory change requires fresh Compliance review because JavaScript JSON parsing does not preserve arbitrary decimal lexical precision. Silent extension of the current key set or conversion behavior is prohibited. Source-level plurality is permitted only at the oracle input boundary because the loader canonicalizes it into one comparison representation; plurality is not permitted in canonical expectations or handler outputs.

### 6.4 Exact answers to QA's three enforcement-mechanics questions

1. **Encoding:** monetary expectations/results at the canonical comparison and handler boundary carry exactly `{ "unit": "usd_cents", "cents": <safe integer> }`. There is no alternative handler-boundary encoding.
2. **Authoritative enforcement layer:** harness loader/runner enforcement is authoritative. The loader canonicalizes controlled oracle monetary expectation positions; the runner validates actual monetary positions structurally and by safe-integer exact value; comparison then uses deep-strict equality. No raw-source lexical scan is needed at the handler boundary because the unit tag and object structure are representation-visible. Source lexical discipline applies at oracle input canonicalization, not as a substitute for handler-output validation.
3. **Integral-value residual:** JavaScript does not expose distinct integer and floating-point numeric subtypes for integral values. Once a numeric cents value is a safe integral value, machinery cannot recover whether source text was written with an integral decimal form such as `.0`, and it cannot infer the handler's internal arithmetic provenance. That is not accepted as a unit-representation loophole: bare numbers, missing/wrong unit tags, fractional cents, unsafe numbers, strings, and alternative objects fail; exact integral cents in the required tagged object pass. The residual epistemic limit is arithmetic provenance and generalized implementation correctness, which golden fixtures cannot prove under any encoding. That limit is controlled permanently by consumer-citation discipline and handler-specific production tests, not by weakening representation enforcement.

This is why QA's fact-1 warning does not defeat option C as the canonical harness representation. The unit-tagged object closes the representation/unit ambiguity that AC-1 identifies. It does not — and no golden harness can — prove that a handler used exact integer arithmetic internally for all inputs. Claims must therefore remain scoped to exact reproduction of the pinned synthetic oracle cases actually executed.

## 7. Composition with the already-reviewed oracle/money hardening pair

The anti-circularity corrective does not require a new divergent design. The existing unlanded QA patch `1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef` already implements the substance of QA's two-element corrective:

1. loader/runner canonicalization of controlled monetary expectations into tagged exact integer-cent objects; and
2. a permanent negative-space harness witness in which handlers returning correct numeric values as raw unitless numbers produce `handler-error`, while tagged exact-cent handlers pass.

Compliance previously gave that exact patch canon-fit PASS as validation-infrastructure machinery. The product-owned manifest wiring patch `462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb` and Compliance-pinned manifest `850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737` complete the oracle-identity half of the deferred pair. Nothing in QA's newer AC review or money-mechanics input supersedes that analysis; together they sharpen why the deferred pair is necessary and how its enforcement boundary must be described.

Accordingly, the correct disposition is not "unaddressed design gap." It is:

- design/canon corrective identified and already canon-fit reviewed;
- operational closure open because the pair is unlanded;
- batch composition must keep oracle pinning and exact-money machinery together in machinery-first/order-preserving form;
- post-landing focused harness, typecheck, real-source validation, required-manifest negative control, and exact final-candidate validation remain mandatory;
- binding use must set `V5_REQUIRE_ORACLE_MANIFEST=1` and `V5_ORACLE_MANIFEST_VERSION=2026-12-17.compliance-pin.v1` unless a superseding approved manifest is issued.

## 8. R2/R3/R4 probe boundary

Compliance endorses Gino's amended probe registry:

- **R2** remains the first-domain-handler integration-level witness: a real handler returning correct cents as a bare number must fail.
- the patch's synthetic wrong-representation witness is a standing harness-level control, complementary to rather than a replacement for R2;
- **R3** remains the oracle-pair watch for machinery-output validation paths and real emitter use;
- **R4** is correctly armed to verify that both elements of the corrective land with the deferred oracle pair.

Even after the pair lands, golden-harness PASS will prove only exact reproduction of doctrine-specified synthetic arithmetic under the pinned oracle. It will not prove production financial correctness, legal correctness, customer pricing correctness, or real-money behavior. That consumer-citation boundary is permanent.

## 9. Interaction with HV-2/HV-3 and other canon

The fixture audit's HV-3 CRLF finding was separately reviewed by Compliance in the G14 CRLF-refusal canon review. QA's HV-2 adversarial-probe stale-metadata corrective input remains queued for separate review. Neither item changes the doctrine decision here.

The audit's positive finding that the QA estate currently contains no unverified machinery-output-representation artifact is accepted as a point-in-time audit result, not a permanent invariant. Future fixture additions must be classified under the same taxonomy before use.

## 10. Disposition

Compliance disposition:

1. fixture-hallucination audit canon PASS;
2. golden-harness AC-1/AC-2 analysis PASS;
3. Gino anti-circularity design/response PASS;
4. conjunctive machine-verification plus consumer-citation doctrine adopted;
5. QA money-representation enforcement-mechanics input absorbed and answered exactly;
6. V5/G1 authoritative comparison money representation fixed as tagged exact integer-cent objects;
7. the 22-position controlled money-key inventory adopted for the current pinned oracle shape;
8. AC-1/AC-2 operationally open pending authorized landing and post-landing validation of the exact oracle/money hardening pair;
9. no implementation, freeze bypass, batch landing, finance-engine certification, contract-generation closure, legal redline, generated-document revision, or database mutation authorized.

The immediate successor requirement is procedural, not conceptual: when the deferred oracle pair is considered, reviewers must verify the exact patch/wiring bytes, preserve the tagged exact-cent representation, preserve the permanent wrong-representation negative witness, wire the exact approved manifest, and capture fresh post-landing evidence before any binding use.
