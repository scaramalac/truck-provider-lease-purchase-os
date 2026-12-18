# NOE — draft v3 pin-record restricted/deferred claims (2026-12-18)

Status: evidence-only amended drafting aid for CTO/pin owner. This supersedes `pin-claim-restrictions-draft-v2-2026-12-17.md`, which itself superseded `pin-claim-restrictions-draft-2026-12-17.md`. v3 applies Pluto's focused completeness correction to the synthetic-estate review posture. CTO may tighten but not loosen. **Not a pin record, not batch assembly, not landing approval, not production authorization.** Exact final candidate evidence remains non-preclaimable.

## 1. Scanner decoupling restrictions required by Pluto primary assurance `19293a88`

1. **Deferred:** no certification claim that `product-evidence-dependency-scan` is an adversarially complete or approved-member-whitelist evidence-input boundary.
2. **Restricted:** a green current scanner run certifies only the narrow dependency/input classes actually implemented and tested in schema v2; it must not be represented as proof against namespace mutation, constructor reacquisition, reflective mutation, process-global state mutation, dynamic code/module acquisition, or cross-file helper contamination.
3. **Restricted:** `product-evidence-surface-separation` certifies exact-git-tree separation from lane-evidence paths only; it must not be inflated into end-to-end validation-input provenance soundness.
4. **Deferred:** scanner whitelist hardening and validation-witness hardening are fast-follow certification items, not primary-batch certified capabilities.
5. **Unchanged non-goals:** no legal/canon compliance, legal enforceability, production readiness, deployment authorization, external transaction authorization, provider compatibility, customer-data readiness, or operational security approval is certified.

Additional fast-follow fact after Pluto assurance: scanner v27 itself is FAILed at `a588963b` for filesystem overwrite-then-read effect escape. No scanner v27/v28 claim may be inserted into the primary pin.

Viktor corroboration adds a mandatory evidence-quality restriction: Windows-local scanner CLI green is vacuous non-evidence because the current `import.meta.url` entrypoint guard can silently exit 0 without running `main()` there. Only scanner executions witnessed on a platform/path form where the entrypoint is real (notably Ubuntu CI) may be cited until the entrypoint repair and non-empty-output control land fast-follow.

## 2. GM-R3 restrictions and non-certified compensating-auditor status

1. **Not certified:** GM-R3 arrangement-parameter matrix scanning is not certified as an adversarially complete dynamic-code, constructor-capability-acquisition, aliasing, or computed-property detection control.
2. **Not certified:** no claim that the matrix scanner alone prevents future arrangement-helper drift through ordinary JavaScript computed/destructuring/reflective forms.
3. **Auditor v1/v2 non-certifying:** Pluto compensating auditor v1 sha256 `a84077c6707e38a884a781c501ea2ddc486acf58d130c69e574ddf08feaa34f6` and v2 sha256 `8111fd7fbea8ed16b3078c34905d297e11834e8ceb60e4d217e50f9a7d01109a` are non-certifying preparation telemetry only. Both failed independent adversarial review; neither may satisfy the exact-tree audit condition.
4. **CTO design decision required:** GM-R3 defer remains blocked unless CTO either (a) ratifies an exact-corpus restricted auditor redesign with finite independently reviewed legacy pins and dynamic-import cross-file closure, or (b) explicitly restricts/reopens the GM-R3 compensating-control design. No general JavaScript/TypeScript soundness claim is permitted.
5. **Exact-corpus boundary if Option A is ratified:** the redesigned auditor may certify only the exact immutable registered arrangement-helper corpus. Current independently corroborated inventory compression is 8 nonliteral numeric use-site pins plus 2 computed write/definition pins; 418 numeric literals require no pins. Any file-byte, occurrence, expression, count, or ordering drift invalidates the audit.
6. **Limited acceptance only:** security/financial validation evidence that consumes registered arrangement helpers is accepted only at the exact final candidate SHA after (a) existing matrix control is green, (b) an independently reviewed CTO-ratified exact-tree auditor finds zero findings on final assembled bytes, and (c) authorized DB-backed validation executes successfully.
7. **Deferred:** generalized arrangement-helper drift prevention against computed property acquisition, constructor reacquisition, dynamic code construction, reflective acquisition, and alias/container escape is deferred to fast-follow.
8. **Unchanged boundary:** matrix green is supporting validation evidence only; it does not replace database constraints, RLS, permission negative probes, financial ledger constraints, exact-SHA validation, or independent review.
9. **No silent expansion:** any final-batch patch touching registered matrix files or matrix registry entries must be explicitly audited on final assembled bytes, especially the synthetic-email sweep and matrix re-pin companions.

## 3. Synthetic-estate and validator restrictions

1. **Atomic composition only:** synthetic-email sweep v2 sha256 `cf9ab0dc27b51a816938cf16c3e48f0faaf44c2574489172e9f4905620937431`, matrix re-pin companion sha256 `f4d36048c03498be942895908606338515869574b7c47cd38376a05dda0dca13`, and Gate-C registry synthetic-email re-pin companion sha256 `d2b7684f06cbf67593b70259ac8c07964cfbeee55a6128f0efcfb8373683f2f6` are certifiable only as an atomic ordered composition with the hash-only Gate-C matching repair. They must not be cherry-picked or represented as independently sufficient; the trio alone shifts line-pinned rows and is red standalone.
1a. **Synthetic-estate review posture:** Certification of the atomic synthetic-estate unit remains blocked until valid second/complementary independent coverage is explicitly accepted or completed, and final exact-tree/composed-tree review passes on the authoritative assembled candidate.
2. **Validator exact identity required:** no silent substitution among validator v1/v2/v3 is permitted. If CTO ratifies v3, the pin must name exact artifact sha256 `05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e`; if not ratified, no validator artifact is certified.
3. **Validator restriction even if v3 is ratified:** static literal scanning is non-certifying supporting telemetry only. Dynamic/template-assembled emails are outside static detection. Exact-candidate database estate inspection plus committed negative canary are mandatory. Complementary-axis review acceptance requires explicit CTO disposition.
4. **Current review posture:** Noe first full independent PASS on v3 includes scratch DB estate+canary; Security independently closed OBS-1 on the static adversarial axis but did not execute DB axes. This is not composed-tree approval.

## 4. Composition gates that must not be omitted

1. **ARMAN-CN-4 compositional rollup repair:** patch-level dual PASS is complete (Pluto `14488a0f`, Security `4b52bd16`), but composed exact-tree review remains required.
2. **Settlement matrix line re-pin companion:** exact companion sha256 `06e45ee8b2f91f3e4fcb5476416978b9251a0860d11c58ea03d80793aa3f7292` is a required batch composition item if settlement isolation remains in batch. Pluto first PASS `9d94b173` exists; second independent exact-bytes review and final composed-tree validation remain required.
3. **Gate-C immutable artifact byte restore:** exact restore sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5` must be verified on final staging and landed bytes.
4. **Exact final candidate SHA/tree hash, exact assembled collector bytes, exact pack rerun, exact heavy validation, witness interference exclusions, and binding-run evidence are not yet present and must not be preclaimed.**

## 5. V5 oracle machinery/wiring restrictions

1. `FIXTURE-ORACLE-PIN` remains operationally open.
2. `FIXTURE-MONEY-UNITS` remains operationally open.
3. V5 golden-fixture harness results are exploratory/infrastructure evidence only and are not binding oracle-pinned certification evidence.
4. No certification claim is made for V5-F01..V5-F12 domain correctness.
5. No certification claim is made for V4-G01..V4-G12 doctrine oracle closure.
6. No claim is made that exact USD-cent oracle comparison is operationally enforced for binding V5 validation.
7. No claim is made that the Compliance oracle pin approves commercial terms, legal terms, customer pricing, production behavior, activation, deployment, generated legal documents, or domain-handler completeness.
8. Hybrid operating-model financial validation must not cite V5 oracle-pinned harness output as acceptance evidence until the machinery+wiring pair lands and required-mode validation passes at the exact final candidate.
9. Any future binding V5 use is blocked until machinery+wiring land together, exact canonical manifest bytes are verified, negative controls fail closed, required-mode validation passes at exact SHA, and independent exact-bytes/composed-tree review is complete.

## 6. Drafting rule

Every deferred item must be named as deferred; every restricted control must say exactly what it does certify. The pin must never represent unresolved security capability as fully certified.
