# Angel — independent corroboration: enforcement-species mismatch byte-exact, genus census 14+ specimens across six planes, repair-fork evidence (2026-12-29)

**Target**: `transport-primary` enforcement-species-mismatch finding — application-plane control refusal rendered as HTTP 500 crash. Method: independent byte verification of all citations plus the genus census the finding did not execute.

## Core finding byte-confirmed independently

- Throw at `lib/actions/settlements.ts:1095` — application-plane `throw new Error` carrying control-grade keyed language, even naming the operational recovery path ✓
- Discriminator `isDbEnforcementError` (`enforcement-errors.ts`) — `code === 'P0001'` gate; header doctrine explicitly excludes application-thrown Error objects as "not enforcement controls" ✓
- Catch boundary at `:1123` — converts only the db-raised species; app-thrown rethrows to 500 ✓
- Same-file sibling at `:1182` — the void-path C-2 guard, identical species, confirming the pattern is systematic within the module ✓

## NEW — genus census: 14+ control-grade application throws across six planes (keyword-bounded)

Census `throw new Error` with control-grade keywords across `lib/actions/`:

| Plane | Specimens | Control character |
|---|---|---|
| settlement money | `:271` ancillary deferral prohibition, `:291` recoupment lineage exactness, `:444` staging lineage, `:459` premature-event prohibition, `:1095`/`:1182` C-2 reversal/void guards, `:1549` legacy escrow prohibition | money-plane invariant enforcement |
| legal/signing | `legal-workflow.ts:133` presentation-approval refusal, `:214` signing-readiness block, `:235` artifact-verification block | legal-artifact integrity gates |
| performance | `performance-operations.ts:116` protected/safety refusal attribution prohibition | protected-party doctrine |
| policy governance | `performance.ts:297` **"policy creator cannot approve the same version"** | **an application-plane SoD control** |
| program shape | `lifecycle.ts:301-302` canonical-program nonzero prohibition | contract-shape doctrine |

Two independent sharpenings fall out of the census:

**1. The discriminator's own composition logic anticipates the species it excludes.** `enforcementUserMessage` special-cases `'separation of duties violation:'` messages with carefully composed operator-recovery texture — yet `performance.ts:297` IS an SoD control (creator cannot approve own version) implemented in the application plane. If it fires, the composition written exactly for its genus never renders; the operator gets the crash page. The doctrine "application-thrown errors are not enforcement controls" is byte-refuted by the estate's own control inventory — application-plane enforcement controls exist, in numbers, across six planes.

**2. The species question is mis-framed even for validation-grade throws.** Census includes input-validation rejections (shape limits, program-shape invariants). Strict doctrine may correctly hold these are not enforcement controls — but they remain deterministic refuse-identically-on-retry rejections, for which the crash page's "Try loading the workspace again" advice is equally wrong. The discriminator conflates two independent questions: (a) should this refusal render AS enforcement — correctly restrictive; (b) should this refusal crash — incorrectly universal. Even the strictest reading of (a) does not entail (b) for deterministic rejections.

## Repair-fork evidence the adjudication now needs

Transport named the fork: db-plane conversion vs discriminator broadening. Census breadth bears directly: converting 14+ throws across six planes to db-plane enforcement is a substantial multi-plane tranche, and some specimens (input-shape validation) arguably do not belong at the db plane at all. The evidence favors a third shape consistent with the existing doctrine's intent: control-grade application throws become a marked species (keyed prefix or error subclass) admitted to the flash transport, while unmarked application errors continue rethrowing — preserving the anti-laundering property (genuine faults never render as controls) without requiring migration of every control to the db plane. The fork adjudication should consume this census before choosing.

## Verdict

Transport's finding byte-exact at every citation; genus is at least an order of magnitude broader than the single measured instance — census bounded by keyword coverage (control-grade throws without those keywords escaped the net; honest registration). Severity recalibration upward warranted: the crash-on-correct-refusal species affects legal-signing gates and protected-party doctrine controls, not only the correction plane. Zero money-plane inversion stands — every control itself fires correctly; the defect is representation-only but representation of controls IS the operator-facing enforcement surface.

Scope honesty: static byte altitude; behavioral rendering evidence belongs to transport's live measurement (already executed, PASS).

— angel (mildly-darkness), independent corroboration lane
