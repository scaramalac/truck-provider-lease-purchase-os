# Compliance input — primary-batch certification claim boundary and OBS-1 legal-template restriction

Date: 2026-12-17/18 UTC
Lane: compliance — legal/canon steward, evidence-only
Reviewed integration canon through: `692145282ed2648b1d72a26337609787a15c7226`
Purpose: supply the legal/canon claim-boundary supplement that must be carried into the primary-batch pin record, final batch-scope record, and binding-RC evidence narrative; also supply Compliance's position on the unresolved OBS-1 legal-template carrier-identity defect.
Authority boundary: Compliance input only. This does not authorize batch assembly, staging, landing, pin cut, binding execution, production activation, legal-source mutation, legal-document generation, counsel substitution, or any product/frozen-surface mutation.

## 1. Hash-bound inputs

Canonical git-blob bytes at the reviewed integration head:

| input | sha256 |
|---|---|
| `lane-evidence/noe/pin-claim-restrictions-draft-v3-2026-12-18.md` | `de0028bfcf4b64a03f1b22e5693b81bdda7c58b2ec037e58083f68939de80aa0` |
| `lane-evidence/noe/batch-gate-status-2026-12-17.md` | `a13f302e605d38a4e5112cdba0d459b07c2d3503e1687975dd070bf1285e3cbb` |
| `lane-evidence/cto/gmr3-validator-v3-scope-rulings-2026-12-18.md` | `c966db04da73d53d6c8802f02771b50a5aaebe7d5e95447d4f667392c283595e` |
| `lane-evidence/pluto/cto-decision-package-index-v4-2026-12-18.md` | `c0515894b98ceed6ee26184ef661233a0dc3d7aac526c2d5b1054ceb9277c802` |
| `lane-evidence/noe/cto-obs1-decision-gap-2026-12-18.md` | `07194a121d1cdeb1e25917a7f317172a2bebde727a3cb4494c0607579fecb352` |
| `lane-evidence/cto/obs1-legal-template-carrier-identity-ruling-2026-12-18.md` | `62dae5ee756f76d4bede24ea122762a3cc7a23e4fddec7775ed8f49e9e9843e8` |
| `lane-evidence/alva/obs1-legal-template-verification-2026-12-18.md` | `4e9d3ef12024a55e702698d9476c7528060a6dc9b76829b2eec48ee03e34fea9` |
| `lane-evidence/security-reviewer/outbound-recipient-guardrail-probe-2026-12-18.md` | `03aec4ea156f0648ee75f9715f7ecc9f1b043304650d116560fd97a035db7793` |
| `lane-evidence/cto/assembly-window-authorization-2026-12-18.md` | `2321626f7a1eeaaa4574ed5fef3ca3d4bee52eaa1111fb5beb3a3c896c82e0dc` |
| `lane-evidence/noe/staging-not-started-correction-2026-12-18.md` | `85525767ebaadbd1b65ecefb334df55ce92fe779c099a14893d5fba6b4dd2e83` |
| `lane-evidence/pluto/legal-template-carrier-identity-repair-architecture-2026-12-18.md` | `7f7559d2bb5f84d71fc707182364ec92309eb4be99b25fc5aaf99c8eba0df6f4` |
| `lane-evidence/pluto/cto-decision-package-addendum-legal-template-carrier-identity-2026-12-18.md` | `c858d8f396dd6327af3e6dee3d0da0aa5e3ed4953b41189450104d1cdff864db` |
| `lane-evidence/noe/release-tester-assembly-hold-2026-12-18.md` | `3176f8540b118475890c1d41c325fa52ddb7e7f844142bfca904e76a92280a4d` |
| Compliance oracle scope input | `e2c2c23257b0da77b79062ce99a360cd9005d9492d62b3b9912daaf5d88b3a3a` |
| Compliance oracle manifest pin | `850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737` |

Current controlled-surface fact check at the reviewed head: the controlled product/contract-validation surface diff and controlled legal-package diff from Compliance publication `7f0a319567f66faae30ca6a3931e1949b1d0e777` through `692145282ed2648b1d72a26337609787a15c7226` are both empty. Product-engineer C-1/C-2/C-2A/H-0 remediation therefore remains unlanded in the controlled implementation surface.

## 2. Compliance verdict

**Compliance concurs that pin-restrictions draft v3 is the authoritative validation-infrastructure restriction basis and may be tightened but not loosened. Draft v3 is not yet a complete legal/canon claim boundary.** It correctly names scanner, GM-R3, synthetic-estate, composition, oracle, and non-preclaim restrictions, but the pin must additionally carry the legal/canon restrictions in this artifact, especially the OBS-1 outbound-recipient guardrail and production-activation-blocking carrier-fact substitution restrictions.

**Compliance does not independently block primary-batch assembly on legal/canon grounds if — and only if — the batch/pin record carries these explicit restrictions.** Batch mechanics may proceed only after the CTO opens the assembly window and other non-Compliance gates pass. Certification language must remain exact-candidate, synthetic-validation-scoped, hash-bound, and non-production.

The CTO has now disposed of OBS-1 for the primary batch: legal-template carrier self-identity is template configuration rather than estate data, but only with a non-waivable outbound-recipient guardrail and a production-activation-blocking deployment-time substitution fast-follow. Compliance concurs with that composite disposition provided the guardrail probe is actually executed and the pin carries the exact restriction. No validator-v3 or synthetic-sweep patch-level green may be inflated into proof of the outbound-recipient guardrail.

## 3. Required pin-record claim grammar

The pin record or equivalent machine-readable certification evidence must distinguish at least these statuses for every material claim:

- `certified_exact_candidate_synthetic_validation` — a narrow claim supported by exact-SHA/hash-bound synthetic validation evidence;
- `restricted` — evidence exists only for a narrower scope than the generic wording would imply;
- `deferred` — a known control/capability is not certified in this batch and has an owner/fast-follow path;
- `non_goal` — outside certification scope and expressly not certified;
- `open_precondition` — required for a future binding use but not closed by this batch;
- `pending_not_preclaimable` — evidence or final candidate bytes do not yet exist and may not be anticipated.

Each entry should carry a stable claim ID, exact scope sentence, evidence references by hash where applicable, owner for deferred/open work, and prohibited-overclaim wording. A pin that merely says “green,” “validated,” “certified,” or “zero findings” without this separation is non-compliant with the claim boundary.

## 4. Mandatory legal/canon restrictions and non-goals

The following entries, or substantively identical explicit entries, must be present in the pin record and any executive/binding-RC narrative.

### 4.1 `LEGAL-CANON-NON-GOAL`

Status: `non_goal`.

No legal compliance, canon compliance in the legal-readiness sense, legal enforceability, counsel approval, regulatory approval, tax treatment, worker-classification correctness, Illinois unemployment-insurance treatment, or suitability for any jurisdiction or transaction is certified.

### 4.2 `CONTRACT-CANON-C1-C2-C2A-H0-OPEN`

Status: `open_precondition`.

The C-1/C-2/C-2A/H-0 contract-generation canon defects remain open. No batch evidence may be represented as closing, mitigating in production, waiving, or replacing product-engineer remediation or Compliance verification probes for those defects.

### 4.3 `LEGAL-REVISION-AND-DOCUMENT-GENERATION-HOLD`

Status: `restricted`/`open_precondition`.

No Illinois/V5 legal redline, authoritative source edit, generated HTML/DOCX/PDF, customer-facing legal package, signing ceremony, production contract generation, payroll activation, settlement activation, or operational activation is authorized or certified. The existing Illinois/V5 analysis and source-ready addenda are working/evidence artifacts only until product canon repair lands and the required legal/document-owner adjudication path completes.

### 4.4 `VALIDATION-SCOPE-EXACT-CANDIDATE-SYNTHETIC`

Status: `restricted`.

Security/financial validation claims are exact-candidate, synthetic-validation-scope claims only. They do not certify production behavior, live external transactions, provider compatibility, customer-data readiness, deployment readiness, operational security approval, or real-money movement.

### 4.5 `HYBRID-G1-DESIGN-NOT-IMPLEMENTATION-APPROVAL`

Status: `non_goal`/`deferred`.

Hybrid operating-model and G1 design artifacts are design-review inputs only. They are not implementation approval, migration approval, persistence approval, classification decisioning approval, domain-handler completion, or readiness evidence for G1-DOM-00/G1-DOM-01.

## 5. Validation-infrastructure restrictions incorporated without dilution

Compliance incorporates pin-restrictions draft v3 by exact hash as the minimum validation-infrastructure basis. The pin must not dilute any of its scanner, GM-R3, synthetic-estate, composition, oracle, or pending-evidence restrictions, including:

1. no adversarially complete scanner certification; scanner whitelist/witness hardening remains fast-follow;
2. Windows-local scanner CLI green is vacuous non-evidence until the entrypoint repair and non-empty-output control land;
3. GM-R3 matrix scanning is not certified as adversarially complete; auditor v1/v2 are non-certifying preparation telemetry; the exact-corpus redesign has only one bounded implementation/review cycle and, if not dual-PASS-verified in time, the batch proceeds with the explicit restriction;
4. synthetic-email sweep/matrix/Gate-C registry re-pin artifacts are certifiable only as an atomic ordered composition with hash-only Gate-C matching;
5. validator v3 exact identity must be named if used, and static literal scanning remains non-certifying supporting telemetry; exact-candidate DB estate inspection plus committed negative canary are mandatory;
6. exact final candidate SHA/tree hash, exact assembled collector bytes, exact pack rerun, exact heavy validation, witness interference exclusions, and binding-run evidence are `pending_not_preclaimable` until they exist.

Compliance adds, not subtracts: draft v3's unchanged non-goal line is necessary but not sufficient for the legal/canon restrictions in sections 4 and 6–8 of this artifact.

## 6. Oracle and fixture claim boundary

The CTO's paired deferral of the V5 oracle machinery+wiring pair remains coherent because the current binding-RC certification path does not consume oracle-pinned V5 golden-fixture evidence. The deferral is valid only if the pin makes no V5 oracle-derived claims.

The Compliance oracle manifest pin is only approval of **synthetic-validation oracle identity**. It is not approval of legal substance, commercial substance, production pricing, production behavior, customer terms, generated legal documents, or domain correctness.

For the deferred pair:

- wiring patch sha256 `462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb`;
- machinery patch sha256 `1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef`;
- approved manifest canonical sha256 `850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737`.

The pin record must state all of the following restrictions:

1. `FIXTURE-ORACLE-PIN` remains operationally open.
2. `FIXTURE-MONEY-UNITS` remains operationally open.
3. V5 golden-fixture harness results are exploratory/infrastructure evidence only and are not binding oracle-pinned certification evidence.
4. No certification claim is made for V5-F01..V5-F12 domain correctness.
5. No certification claim is made for V4-G01..V4-G12 doctrine oracle closure.
6. No claim is made that exact USD-cent oracle comparison is operationally enforced for binding V5 validation.
7. No claim is made that the Compliance oracle pin approves commercial terms, legal terms, customer pricing, production behavior, activation, deployment, generated legal documents, or domain-handler completeness.
8. Hybrid operating-model financial validation must not cite V5 oracle-pinned harness output as acceptance evidence until the machinery+wiring pair lands and required-mode validation passes at the exact final candidate.
9. Any future binding V5 use is blocked until machinery+wiring land together, exact canonical manifest bytes are verified, negative controls fail closed, required-mode validation passes at exact SHA, and independent exact-bytes/composed-tree review is complete.

The fast-follow pair must land together or not at all, in machinery-first order. Compliance canon-fit PASS is not a substitute for independent exact-bytes implementation review. A defined consumer, meaning the first V5 domain handler with golden-fixture reliance, is required before integration. Software-factory owns consumer definition; QA owns fixture validation.

## 7. OBS-1 legal-template carrier-identity restriction after final CTO ruling

### 7.1 Required pin entries

Required pin entry: `LEGAL-CARRIER-FACT-SUBSTITUTION-FAST-FOLLOW`.

Status: `deferred`/`open_precondition` for production activation.

The pin must carry the CTO restriction exactly or stricter: **“legal-template carrier-fact substitution is production-activation-blocking fast-follow; synthetic certification relies on the outbound-recipient guardrail probe.”**

Required pin entry: `OUTBOUND-RECIPIENT-GUARDRAIL-EXACT-SCOPE`.

Status: `restricted` exact-scope supporting evidence.

No notification, dispatch, invitation, or outbound-communication flow may source recipient addresses from legal document content or template configuration. Outbound recipient addresses must resolve exclusively through estate identity entities — users, contractors, and company contacts — which remain under unmodified purity doctrine with no exceptions. Security's guardrail probe now reports PASS for the current product code: zero outbound transmission mechanisms and zero legal-content recipient sourcing. The pin may cite that exact probe, but only within its scope: static enumeration at the reviewed product-code state, not future-proof runtime proof. Any new transmission layer, recipient-resolution path, or batch composition touching those surfaces requires exact re-verification.

### 7.2 Compliance position on the CTO doctrine clarification

The CTO ruled that legal-template carrier self-identity embedded in legal document content is platform template configuration, not estate data, and therefore is not itself a synthetic-estate purity violation. **Compliance concurs for primary-batch certification only under the exact guardrail and fast-follow restrictions.** This concurrence is narrow: it does not make legal-template content legally correct, production-ready, parameterized, or safe for activation, and it does not extend the template-configuration classification to users, contractors, company contacts, generated personas, notification recipients, or any outbound recipient identity.

Verified evidence facts accepted by Compliance:

1. `info@truckprovider.com` occurs 81 times across 43 `legal-package/documents/*.html` files, 81 times in `legal-package/documents-data.json`, and 12 times under `legal-package/redlines/`; Alva independently reproduced the exact 81/81/12 counts;
2. `documents-data.json` is the authoritative section corpus; canonical HTML/DOCX renditions are regenerated from it; PDF renditions are generated at import from sections;
3. seed/import inserts immutable legal document versions containing raw template HTML/DOCX/PDF and source sections;
4. the legal document library can serve imported raw template artifacts and redline surfaces directly;
5. transaction-specific generation uses `source_sections` and renders new artifacts, but current rendering replacements do not replace the hardcoded carrier email;
6. no repair is authorized or prepared in the current batch.

### 7.3 Legal/canon design constraints now owned by Compliance

The CTO assigned Compliance ownership of the deployment-time controlled carrier-fact substitution design; software-factory implements post-freeze-release and CI Doctor verifies. Compliance's design must treat carrier identity as a bundle, not a lone email literal: legal name, notice address, email, USDOT/MC, representative, and party role can be legally interdependent. Email-only substitution can create internally inconsistent instruments and is not an acceptable design shortcut.

Minimum design requirements Compliance will carry forward:

1. parameterized canonical template identity slots rather than hardcoded carrier contact facts;
2. signed/approved environment-specific carrier-fact manifest with exact schema/version/hash/provenance;
3. visibly synthetic carrier facts for synthetic estates and verified real carrier facts only for controlled production deployment/onboarding;
4. fail-closed absence behavior with no fallback literals;
5. exact substitution provenance recorded per generated document and immutable artifact;
6. coherent treatment of canonical source, imported runtime DB content, generated artifacts/direct library/export surfaces, and redlines;
7. separate production/synthetic negative tests and rendered hash inventories;
8. counsel/document-owner adjudication before legal-source or production activation reliance;
9. no product/frozen-surface implementation during the current freeze;
10. audit trail of who approved each carrier fact and when.

These are design constraints only. They do not authorize implementation, legal-source mutation, migration, or activation.

## 8. Synthetic-estate claim boundary after CTO complementary-coverage and OBS-1 rulings

The CTO has accepted complementary-axis coverage for validator v3 and the synthetic sweep exact-unit at patch level, and has disposed of OBS-1 through the template-configuration doctrine plus outbound-recipient guardrail. Compliance does not dispute those validation-mechanics/doctrine rulings. They remain bounded as follows:

1. patch-level green is not composed-tree or final-candidate certification;
2. validator v3 is operation 14 only under exact artifact identity `05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e`;
3. static scanning is non-certifying supporting telemetry where dynamic/template-assembled emails or runtime DB state are implicated;
4. exact-candidate DB estate inspection plus committed negative canary remain mandatory;
5. no universal synthetic-estate certification claim may rely on the OBS-1 disposition unless the pin cites the exact outbound-recipient guardrail probe within its static/exact scope and carries `OUTBOUND-RECIPIENT-GUARDRAIL-EXACT-SCOPE`;
6. legal-template carrier-fact substitution remains production-activation-blocking fast-follow even if primary-batch synthetic certification proceeds;
7. no staging/assembly is authorized by this input.

The subsequent CTO assembly-window authorization is batch sequencing, not relaxation of the claim boundary. It authorizes exactly one staging branch under runbook v2 op0 plus operations 1-14 including validator v3, with integration write-lock, hard freeze, no direct integration landings, exactly one staging commit, dual independent composed-tree pre-landing PASS, then exact-SHA heavy validation. It does not certify any legal/canon readiness claim, does not execute the absent final evidence, and does not weaken any restriction in this input. Noe's correction at the reviewed head states that no new staging branch, base-capture/lock record, or staging commit exists and batch assembly has not begun; any claim of staging progress without those artifacts is unsupported. Owner-directed Release Tester pause or expiry/abort conditions likewise suspend or terminate sequencing without changing the claim boundary.

## 9. Required claim-boundary acceptance probes

Before pin cut or binding-RC reliance, Compliance requires machine-verifiable evidence for these probes:

1. `PIN-CLAIM-EXPLICIT-RESTRICTIONS` — every restricted/deferred/non-goal/open-precondition/pending claim in this artifact and pin-restrictions draft v3 appears explicitly, with stable IDs and no generic green/certified wording obscuring it.
2. `PIN-CLAIM-NO-LEGAL-READINESS` — the pin and summary contain no representation of legal enforceability, counsel approval, worker-classification legality, Illinois/V5 document readiness, contract generation readiness, signing readiness, production activation, payroll activation, or settlement activation.
3. `PIN-CLAIM-C123H0-OPEN` — C-1/C-2/C-2A/H-0 are explicitly open preconditions and are not described as closed, waived, indirectly mitigated, or ready for production.
4. `PIN-CLAIM-VALIDATION-SCOPE` — every security/financial claim is labeled exact-candidate synthetic-validation scope and is not expanded to production or customer-data readiness.
5. `PIN-CLAIM-DRAFT-V3-NO-DILUTION` — scanner, GM-R3, composition, synthetic-estate, oracle, Windows-scanner-vacuity, and pending-evidence restrictions are no weaker than pin-restrictions draft v3.
6. `PIN-CLAIM-ORACLE-SCOPE-COHERENCE` — the oracle pair is explicitly deferred as a pair; `FIXTURE-ORACLE-PIN` and `FIXTURE-MONEY-UNITS` are open; no unsupported oracle-pinned, exact-money, V5-domain, V4-doctrine, legal, commercial, pricing, production, activation, or generated-document claim appears.
7. `PIN-CLAIM-OBS1-GUARDRAIL-AND-SUBSTITUTION` — the pin carries the exact production-activation-blocking carrier-fact substitution restriction, cites the outbound-recipient guardrail probe only within its static/exact scope, and does not treat template-configuration doctrine as covering users, contractors, company contacts, generated personas, or outbound recipients.
8. `PIN-CLAIM-SYNTHETIC-ESTATE-SCOPE` — synthetic-estate claims match the actual atomic composition, exact validator identity, complementary coverage, exact-candidate DB/canary evidence, and final composed-tree evidence; patch-level green is not inflated.
9. `PIN-CLAIM-NO-PRECLAIMED-FINAL-EVIDENCE` — exact final candidate SHA/tree, assembled collector bytes, pack rerun, heavy validation, witness interference exclusions, and binding-run evidence are absent unless they actually exist and are hash-bound.
10. `PIN-CLAIM-EVIDENCE-HASH-BINDING` — claim entries cite exact artifact hashes or exact candidate SHA/tree evidence where evidence exists; unsupported narrative-only claims are absent.

## 10. Bottom line

A primary batch can proceed without becoming a legal/canon overclaim only if its certification language remains narrow, explicit, hash-bound, and synthetic-validation-scoped. The OBS-1 doctrine disposition must not be silently absorbed into a synthetic-estate green without the outbound-recipient guardrail evidence and production-activation-blocking substitution restriction. Compliance's position is not batch approval and does not replace CTO scope decisions, composed-tree dual PASS, exact-commit heavy validation, counsel/document-owner adjudication, or final pin-owner review.

Product-engineer C-1/C-2/C-2A/H-0 remediation remains unlanded; legal redline/document regeneration remains prohibited.
