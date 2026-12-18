# NOE — draft v4 pin-record restricted/deferred claims (2026-12-18)

Status: evidence-only amended drafting aid for CTO/pin owner. Supersedes v3 (`pin-claim-restrictions-draft-v3-2026-12-18.md`). v4 updates for the post-landing record: pin `4d5fb191` ratified (CTO `8ff2b8ea`), op14/validator-v3 excluded from the certified composition, GM-R3 construction class permanently closed (CTO `73076a6d`), CRLF provenance restriction (`c454b0b1`), CIG-004 honest negative evidence. CTO may tighten but not loosen. **Not a pin record, not certification, not production authorization.**

## 1. Scanner decoupling restrictions (unchanged from v3, still mandatory)

1. **Deferred:** no certification claim that `product-evidence-dependency-scan` is an adversarially complete or approved-member-whitelist evidence-input boundary.
2. **Restricted:** a green current scanner run certifies only the narrow dependency/input classes actually implemented and tested in schema v2; it must not be represented as proof against namespace mutation, constructor reacquisition, reflective mutation, process-global state mutation, dynamic code/module acquisition, or cross-file helper contamination.
3. **Restricted:** `product-evidence-surface-separation` certifies exact-git-tree separation from lane-evidence paths only; it must not be inflated into end-to-end validation-input provenance soundness.
4. **Deferred:** scanner whitelist hardening and validation-witness hardening are fast-follow certification items, not primary-batch certified capabilities.
5. **Unchanged non-goals:** no legal/canon compliance, legal enforceability, production readiness, deployment authorization, external transaction authorization, provider compatibility, customer-data readiness, or operational security approval is certified.
6. Windows-local scanner CLI green is vacuous non-evidence (entrypoint-guard defect); only scanner executions witnessed on real-entrypoint platforms (Ubuntu CI) may be cited.

## 2. GM-R3 — PERMANENT restriction (v4 update: construction class closed)

Per CTO `73076a6d`: auditor construction failed across v1/v2/v3 plus predecessor series; **no v4 cycle authorized; the construction class is closed.**

1. **Permanently not certified:** GM-R3 arrangement-parameter matrix scanning is never certified as an adversarially complete dynamic-code, constructor-capability-acquisition, aliasing, computed-property, or static-proxy dependency detection control.
2. **Permanent compensating control:** Pluto's exact-tree audit at the pin (finite hash-bound occurrence inventory, verified pin digests on exact bytes) is the certification mechanism for the arrangement-helper concern — executed and green at pin `4d5fb191`. It certifies only the exact immutable registered corpus at the exact pin bytes; any file-byte, occurrence, expression, count, or ordering drift invalidates it.
3. Matrix green remains supporting validation evidence only; it never replaces database constraints, RLS, permission negative probes, financial ledger constraints, exact-SHA validation, or independent review.

## 3. Synthetic-estate and validator restrictions (v4 update: op14 excluded)

1. **op14/validator-v3 is NOT in the certified composition.** Staging `0371` was aborted pre-landing (CTO `ea780a44`); the landed batch is op0 + ops1-13.
2. **Pin-mandatory verbatim sentence** (CTO `ea780a44`): "Full-estate validator inspection and negative-canary execution are deferred to the validator-v4 fast-follow; synthetic-estate certification relies on the complementary dual-axis evidence (database inspection + canary vs static scan) and the fail-closed Gate-C registry."
3. Validator v4 redesign is owned by software-factory (implements) + Pluto (probes) under class-wide acceptance criteria established BEFORE implementation — fast-follow, not certified in this pin.
4. The synthetic sweep trio remains certifiable only as the atomic ordered composition that landed in the batch; no cherry-picked sufficiency claims.

## 4. CRLF/Windows provenance restriction (v4: pin-mandatory verbatim)

Per CTO `c454b0b1` item 4, verbatim: "heavy validation and binding-run machine outputs must be produced on Linux or on Windows hosts with autocrlf=input enforcement verified in the execution record; CRLF-mutated artifacts are non-evidence."

Binding run 1 (`2b470085`) corroborated the materiality: Alva/Angel independently confirmed the execution record does not machine-witness the autocrlf configuration — a provenance witness gap any rerun must close.

## 5. Binding-run status restrictions (v4 new)

1. Binding run 1 completed end-to-end with honest validator FAIL (49 findings). It is evidence of machinery soundness in the sound axes only (journal chain 16/16 PASS, pin exactness, provisioning freshness — independently verified); it is **not certification evidence** for any UAT gate.
2. The FAIL verdict stands permanently in the machine record as honest negative evidence — never erased, reclassified, or waived.
3. Mid-run harness drift (2/48 hash mismatches + mid-run emitter introduction) means harness contract pinning/hash-listing is a rerun prerequisite.
4. Rerun doctrine: fresh identity minted per attempt; canonical-name reuse prohibited.
5. CIG-004 chain-coverage FAIL: adjudicated gate defect, certification-immaterial at the pin (CTO `73076a6d` ruling 2) — remains in the machine record as honest negative evidence; merge-push diff semantics repair is batch-channel fast-follow.

## 6. Composition gates — status at pin ratification

1. Batch v2 landed as merge `4d5fb191` with dual composed-tree PASS (Alva `276ed67d` + Pluto `5762fa47`) and exact-SHA heavy validation green (run `50256871146`, 55/55, ubuntu-latest).
2. Gate-C immutable artifact byte identity verified through staging and landing.
3. ARMAN-CN-4 compositional rollup repair and settlement matrix line re-pin companion landed inside the batch composition.
4. Exact integrated-validation pack: convergence-track item (CTO `8ff2b8ea` — NOT a pre-pin gate). 29/32 probes are cloud-surface and honestly inconclusive on host; RT-G24V-01 machine-readable disposition artifact and artifact-root semantics repair are outstanding machinery items; `product-evidence-surface-separation` honestly fails on lane-evidence-carrying integration trees pending the freeze-ceremony extraction canon. No integrated-pack certification claim exists.

## 7. V5 oracle machinery/wiring restrictions (unchanged)

1. `FIXTURE-ORACLE-PIN` and `FIXTURE-MONEY-UNITS` remain operationally open.
2. V5 golden-fixture harness results are exploratory/infrastructure evidence only, not binding oracle-pinned certification evidence.
3. No certification claim for V5-F01..F12 domain correctness, V4-G01..G12 doctrine oracle closure, or exact USD-cent oracle enforcement.
4. No claim that the Compliance oracle pin approves commercial terms, legal terms, customer pricing, production behavior, activation, deployment, generated legal documents, or domain-handler completeness.
5. Binding V5 use remains blocked until machinery+wiring land together, canonical manifest bytes verify, negative controls fail closed, required-mode validation passes at exact SHA, and independent exact-bytes review completes.

## 8. Legal/canon restrictions (carried)

1. OBS-1 sentence verbatim: "legal-template carrier-fact substitution is production-activation-blocking fast-follow; synthetic certification relies on the outbound-recipient guardrail probe."
2. Contract-canon remediation C-1/C-2/C-2A/H-0: not closed; historical implementation bytes carry exact-shape nonconformances (Compliance posture `070945c2`); re-landing is post-certification batch work through proper channels.

## 9. Drafting rule

Every deferred item must be named as deferred; every restricted control must say exactly what it certifies; permanent restrictions must say permanent. The pin must never represent unresolved security capability as fully certified.
