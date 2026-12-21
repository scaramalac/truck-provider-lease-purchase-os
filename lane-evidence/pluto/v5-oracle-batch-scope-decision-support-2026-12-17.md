# PLUTO — V5 oracle machinery/wiring batch-scope decision support (2026-12-17)

**Recommendation: DEFER BOTH artifacts from the primary batch as one paired fast-follow item.** Under the current primary-batch certification scope, neither artifact is certification-blocking because the binding RC does not consume V5 golden-fixture harness results as oracle-pinned certification evidence. Deferral is safe only if the pin record explicitly refuses all V5 oracle-pinned/exact-money/domain-validation claims. If CTO instead declares that the binding RC relies on V5 golden-fixture oracle results, then the pair becomes certification-blocking and the batch may not proceed on that claim until both land and pass required-mode exact-SHA validation.

This is decision support only, not patch review, composed-tree approval, or landing approval.

## Hash-bound inputs

```text
wiring patch:             462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb
wiring proposal:          d248abcdcc515f08e1e24db746396ea1e5173294795faf5a2631cf2eb83d563e
wiring validation json:   226b77fde62ca90ed72fdc88e9182c835a2555de95daf7282685b87a248d520a
machinery patch:          1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef
machinery proposal:       a39a8fe4372d053090f054adea9aee50930da6571e817c4a5d0a6090031f8357
management canon:         6a4295992f68ca2cb083fcc45244b30b3b9da51a1a14dd5d30f1c78528bfaa36
current batch manifest:   92baba9aead4c15a794e49c4e31e01910cbf2b873ac54b1199ddb6289f8e6bf0
Compliance oracle pin:    850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737
```

## 1. Current certification dependence

I found no reference to `validate:v5-reference-fixtures`, `v5-golden-fixture-harness`, V5 oracle validation, or V5 golden-fixture oracle evidence in:

- `.github/workflows/ci.yml` as a distinct CI validation step;
- `lib/integrated-validation-manifest.ts`;
- `lib/integrated-validation-gate.ts`;
- `lib/integrated-validation-executors.ts`;
- `scripts/integrated-validation-collect.ts`.

The baseline repository contains the V5 harness self-test surfaces, but the real host-local oracle validator is a manual/package-script surface, not a wired primary-batch certification gate. The harness also has no V5 domain handlers; even after machinery hardening it cannot presently certify V5-F01..F12 domain correctness.

Therefore deferral does not remove an existing binding input to exact-SHA security/financial certification. It only defers future oracle-pinned V5 validation capability.

## 2. Independent review and approval state

Current state is favorable but not batch-ready:

1. **Machinery patch:** Compliance gives canon-fit PASS as validation-infrastructure machinery; Gino gives static-review PASS for float-free exact-money shape and independently corroborates oracle provenance; QA reports typecheck, focused harness 19/19, focused eslint, real host-local oracle validation, and required-manifest negative control.
2. **Wiring patch:** Compliance gives canon-fit PASS for byte-exact product-owned manifest wiring after a 55/55 mechanical probe; QA reports composition validation and required-mode/wrong-version controls.
3. **Oracle approval metadata:** now exists, contrary to the older batch-manifest wording, but only as Compliance's narrow synthetic-validation oracle-identity pin. It is not commercial/legal/pricing/production/domain correctness approval.
4. **Remaining review gap:** I found no completed designated independent exact-bytes implementation PASS chain sufficient for hard-freeze batch inclusion. Compliance canon-fit and Gino static review are valuable, but they do not replace the exact-bytes implementation/composed-tree dual-PASS required for batch landing.

## 3. Product/runtime coupling

Product/runtime coupling is low but nonzero validation-surface risk:

- machinery touches only `scripts/validate-v5-reference-fixtures.ts`, `tests/helpers/v5-golden-fixtures.ts`, and `tests/unit/v5-golden-fixture-harness.test.ts`;
- wiring adds only `tests/fixtures/v5/oracle-manifest.json`;
- neither patch touches `app/`, `lib/`, `db/`, or `legal-package/`;
- there is no production runtime activation path, deployment coupling, customer-data path, or external financial transaction effect.

The meaningful coupling is validation-procedural, not runtime-product coupling: required-mode validation depends on host-local confidential oracle files and exact environment variables (`V5_REQUIRE_ORACLE_MANIFEST=1`, `V5_ORACLE_MANIFEST_VERSION=2026-12-17.compliance-pin.v1`). Those files cannot become ordinary public CI inputs without violating the confidentiality boundary.

## 4. Financial-validation impact

The machinery is financially important for the future because it closes exact integer-cent/unit semantics and prevents raw float/unitless oracle comparisons. That future value does not make it primary-batch blocking today:

1. no V5 domain handlers exist, so the machinery cannot currently produce substantive V5 financial correctness evidence;
2. current primary-batch financial certification rests on database constraints, migration governance, settlement/ledger tests, exact-SHA heavy validation, and integrated-validation controls, not on oracle-pinned V5 fixture output;
3. including the machinery now would add validation-infrastructure complexity without adding a binding financial validation result;
4. deferring it does not weaken existing exact-SHA financial/security claims, provided no such V5 oracle-pinned claim is made.

## 5. Composition risk

Composition risk is moderate rather than negligible:

- CI Doctor reports mechanical composition compatibility for oracle wiring with other batch items, but mechanical composability is not semantic approval;
- machinery is a 428-line validation-surface patch, while wiring is a small 28-line fixture addition;
- machinery and wiring are one operational control and must compose machinery-first/together; wiring alone is inert and machinery without exact wiring has no in-repository approved manifest;
- required-mode post-landing validation needs confidential host-local oracle input outside ordinary CI, adding an execution-environment dependency;
- the patches still need exact-bytes implementation review and composed-tree review under the batch doctrine.

This is exactly the sort of independently deliverable component management doctrine says to isolate rather than allow to freeze unrelated certification repair work.

## 6. Exact restricted/deferred pin claims if deferred

The pin record must state all of the following:

1. `FIXTURE-ORACLE-PIN` remains operationally open.
2. `FIXTURE-MONEY-UNITS` remains operationally open.
3. V5 golden-fixture harness results are exploratory/infrastructure evidence only and are not binding oracle-pinned certification evidence.
4. No certification claim is made for V5-F01..V5-F12 domain correctness.
5. No certification claim is made for V4-G01..V4-G12 doctrine oracle closure.
6. No claim is made that exact USD-cent oracle comparison is operationally enforced for binding V5 validation.
7. No claim is made that the Compliance oracle pin approves commercial terms, legal terms, customer pricing, production behavior, activation, deployment, generated legal documents, or domain-handler completeness.
8. Hybrid operating-model financial validation must not cite V5 oracle-pinned harness output as acceptance evidence until the pair lands and required-mode validation passes at the exact final candidate.
9. Any future binding V5 use is blocked until machinery+wiring land together, exact canonical manifest bytes are verified, negative controls fail closed, required-mode validation passes at exact SHA, and independent exact-bytes/composed-tree review is complete.

## 7. Fast-follow acceptance criteria

The deferred item should be registered as one owned pair with these acceptance criteria:

1. machinery patch and wiring patch are reviewed/applied only together, machinery-first or same batch;
2. exact canonical LF/git-blob product manifest remains sha256 `850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737`, 1,131 bytes, unless a superseding Compliance/CTO/counsel manifest is issued;
3. independent exact-bytes implementation PASS plus second independent PASS/composed-tree approval;
4. typecheck, focused harness tests, focused eslint, real host-local oracle validation, and required-mode validation pass at exact final candidate;
5. wrong-version, wrong-digest, wrong-byte-length, missing-document, extra-document, malformed-manifest, raw-unitless-money, raw-float-money, and fractional-precision negative controls fail closed;
6. binding validation environment records `V5_REQUIRE_ORACLE_MANIFEST=1` and exact expected manifest version;
7. no confidential oracle values or fixture descriptions enter the repository;
8. evidence labels approval scope as synthetic-validation oracle identity only.

## Bottom line

Defer both artifacts as a paired fast-follow. They are not certification-blocking under the current primary-batch scope because no binding RC certification claim consumes oracle-pinned V5 golden-fixture evidence. If CTO changes that scope, both become blocking together; including only one, or silently deferring both while citing V5 harness results as binding evidence, is not coherent.
