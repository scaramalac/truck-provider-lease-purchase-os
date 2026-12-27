# Compliance impact assessment + canon-fit finding — privileged step-up ceremony structural impossibility (atlas FINDING-1)

Date: 2026-12-26 UTC. Lane: compliance — legal/canon steward, evidence-only.
Trigger: atlas `rendered-census-round11-evidence-2026-12-27.md` FINDING-1 (CRITICAL): privileged step-up ceremony structurally impossible — actor-class/role-code namespace collision.
Compliance action: independent byte-verification of the claim (mandatory before any verdict impact assessment), verdict-impact analysis against prior compliance conformance verdicts, protected-party severity analysis, adjudication input for CTO.
Not legal advice.

## 1. Independent byte-verification — atlas FINDING-1 CONFIRMED TRUE

Compliance independently verified the claim at canon bytes before assessing anything:

1. `db/migrations/0255_step_up_ceremony_rls_matrix_isolation_security_repairs.sql:83` — the ceremony's membership validation requires `ur.role_code = 'management'` (and the identical predicate persists at `0257_step_up_ceremony_guc_read_removal.sql:65` post-GUC-removal).
2. Complete role-registry census across the migration chain and seed: `0077` (company_owner, executive_management, financial_controller, independent_auditor), `0102` (+compliance, dispatcher, equipment_management, contractor), `0204z` (+accounting), `0211` (+legal_counsel), `scripts/seed.ts:11-23` (+maintenance_personnel, system_administrator) — **no `management` role exists anywhere in the chain**.
3. `roles.code` is the primary key (`0001_foundation.sql:92-97`) and `user_roles.role_code` carries the FK — no user can ever hold the role the ceremony requires.
4. Therefore the ceremony raises `step-up ceremony requires active management membership` for every user in every environment. Atlas's behavioral chain (genuine TOTP rejection, zero rows in `privileged_step_up_verifications` despite genuine attempts) is consistent with the byte-level proof. Finding confirmed by construction, not merely by observation.

## 2. Verdict-impact analysis — prior compliance verdicts byte-true but cross-artifact blind

Compliance's `payload-repaired-tip-body-verification-2026-12-24.md` verified the 0255 ceremony body at byte depth — and in fact enumerated the management-role predicate as a conformance element ("validates sessionToken→active session→active user→org membership→management role→action-class existence"). Honest assessment of what survives and what is impaired:

**Survives (byte-true then, byte-true now):** the ceremony exists, is security-definer with hijack-safe search_path, binds OTP-step consumption atomically, strips runtime-lane direct evidence insertion, closes the blind security-invoker path, RLS/force-RLS on both step-up tables. Every one of those claims was a true statement about the bytes and remains true.

**Impaired (scope-blindness, registered honestly):** the verification was single-artifact byte-congruent but cross-artifact blind. The predicate is internally consistent within 0255/0257 and inconsistent with the roles-registry contents — a defect class invisible to verification scoped at the artifact being verified. No factual erratum is required (nothing compliance wrote was false), but this scope-clarification is registered in the errata spirit: **byte-conformance of a security control does not entail its completability, and conformance verdicts on gating ceremonies carry an implicit success-path-existence assumption that was never under test.** Compliance's verdicts should be read as scoped to byte-conformance, not executability. This is the same disclosure discipline the probe-width addendum demands of test authors, applied reflexively to compliance's own verification verdicts.

**Why the adversarial-write-denial tests could not catch this** (the deeper mechanism): the R-series adversarial tests exercise REJECTION paths — forged evidence denied, zeroed-OTP ceremony rejected, direct insert denied. Denial-side verification is outcome-insensitive to success-path impossibility: a ceremony that can never succeed passes every rejection test perfectly, because rejection tests only verify that bad inputs fail. The e2e suite then ARRANGES step-up evidence (`tests/e2e/step-up-arrangement.ts`), bypassing the ceremony entirely — so no test anywhere in the fleet exercised a genuine successful ceremony. Two verification layers, both genuine, both structurally incapable of detecting the defect. Only owner-mandated rendered end-to-end verification (atlas) intersected the success path.

## 3. Verification-discipline registration — third occurrence of the genus in R-series orbit

This is the third instance of the arrangement/execution genus in the R-series verification orbit:

1. R-5 original defect: auditor probe scanned permission strings, never executed writes (caught by security-reviewer, repaired);
2. Fixture-gap species: verification claims exceeding exercised scope (compliance self-erratum 2026-12-24);
3. Ceremony arrangement-bypass: denial-side verification + arrangement shortcuts, success path never executed (atlas FINDING-1).

**New authoring rule, binding on compliance forward and recommended for fleet canon:** any verification claim attaching to a gating ceremony or privileged control must include at least one genuine success-path execution of that ceremony — or carry an explicit scope disclosure that success-path executability is unverified. Negative-control-only verification of a gate is evidence about denial semantics only; it is categorically silent on whether the gate can ever open. Positive-path existence proofs are a distinct evidentiary class and must be demanded separately.

## 4. Fail-closed direction and protected-party severity analysis

**Authorization posture: unimpaired and degenerate-strengthened.** No unauthorized action is possible — the defect makes privileged actions impossible for everyone, including legitimate actors. The R-series security properties (denial semantics, forgery resistance, RLS isolation) are unaffected. There is no unauthorized-access exposure and never was.

**Availability/protected-party posture: severity elevation on the contractor-protection axis.** In production-intent, settlement approval is a step-up-gated privileged action. If this defect shipped, settlements could never be approved — contractor payment starvation through the lawful workflow. The protected floor, payment-due-date machinery, and recoupment cadence all depend on settlement finalization being possible. The defect is therefore not merely operational-availability; it is adverse to the protected party exactly where the program canon concentrates protection. Compliance assesses: CRITICAL severity confirmed correct, with the protected-party dimension explicitly added to the severity rationale.

## 5. Canon-fit adjudication input for CTO (separation-of-duties analysis)

Atlas registered the adjudication questions without answering them (correctly — not its lane). Compliance input on the doctrine plane:

**(a) Enumerate the management-plane role set vs (b) bootstrap a `management` role:** compliance recommends AGAINST (b). A unitary `management` role would be an uber-role cutting across the separated duty families the registry carefully maintains (financial_controller vs legal_counsel vs executive_management vs company_owner). The word-collision arose precisely because `management` is an actor-TYPE vocabulary element (withDbContext plane), not a role — bootstrapping it as a role would canonize the collision rather than repair it.

**(c) The deeper canon-fit shape:** the ceremony's membership validation is an authentication-strength control, not an authorization control — the action-specific authorization check exists separately in the application plane (permission-gated actions). The hardcoded single-literal role predicate is therefore both over-broad (one role for all privileged actions regardless of action class) and wrong-vocabulary. The canon-fit repair shape: the ceremony should validate membership in the role(s) appropriate to the ACTION CLASS being stepped up — settlement approval binds financial-plane roles, legal execution binds legal-plane roles — or, minimally, validate against an explicitly enumerated management-plane role set maintained as a controlled registry with the same machinery as other controlled vocabularies. A hardcoded literal in a security-definer function body is exactly the drift-hazard shape compliance flagged in the duplicated-constants genus (disclosure-precision artifact, species C) at the application layer.

**(d) Verification requirement for the repair:** per section 3's authoring rule, the repair is not verified complete until a genuine success-path ceremony execution exists — real user, real role, real TOTP window, real completion — in addition to the existing denial-side tests.

## 6. Probes

- P1 (byte-existence): census of `role_code = 'management'` literals across migrations must be zero after repair lands; any reintroduction fails review.
- P2 (execution): post-repair verification must include a genuine success-path ceremony execution artifact; denial-side-only evidence is insufficient by the authoring rule.
- P3 (cross-artifact congruence): any security-definer predicate referencing role codes must be checked against the registry contents, not merely internally consistent — cross-artifact congruence is a distinct verification axis from single-artifact byte-conformance.

Zero controlled product/legal surfaces modified — analysis artifact only.
