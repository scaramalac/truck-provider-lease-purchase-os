# Live-silence census — ancillary server-action surface (2027-01-01)

Lane: `live-silence-ancillary`. Scope is static byte-analysis of `lib/actions/ancillary.ts` only, plus the minimum consumer/transaction bytes needed to decide whether an emitted key is effective. No tests, servers, database access, or git operations were run.

## Verdict

The ancillary action surface has **no catch-and-continue hole**: all 10 `catch (error)` clauses terminate in `throw error` after their keyed conversions, so none falls through into a success redirect. It nevertheless carries **one severe silenced post-write success**: external consent reconciliation writes an evidence row, discards its id, and redirects to `consent_reconciliation=recorded`, while the management page consumes only the camel-case UUID parameter `consentReconciliation`; the successful mutation therefore renders no keyed outcome at all. A second, non-severe discard exists in contractor self-election exact replay: the existing election id is available but the callback returns `void`, producing the keyed outcome-uncertain error rather than a verified success. Eight mutation actions have no catch/conversion boundary at all, so database constraint or enforcement failures there escape as digest-texture failures rather than keyed refusals; these are moderate, not severe, because `withDbContext` rolls back callback errors before commit.

Finding count used here: **10 discrete defective mutation-outcome paths** = 1 severe silenced success + 1 moderate keyed-but-discarded replay + 8 moderate no-catch digest exposures. Severe count: **1**.

## Verified classification basis

- `withDbContext` opens with `begin` (`lib/db.ts:52`), commits only after the callback result (`lib/db.ts:69-70`), and rolls back on callback error (`lib/db.ts:72-74`). Verified fact: errors thrown inside action callbacks do not commit the callback's earlier writes. Inference bounded by static analysis: a failure of `commit` itself could still be outcome-uncertain, but no action-specific evidence of that path was measured.
- `redirectOnEnforcementError` converts database enforcement errors to a flash/keyed redirect (`lib/actions/enforcement-errors.ts:57-79`) and rethrows non-enforcement errors untouched (`lib/actions/enforcement-errors.ts:80`); its comment states that `redirect()` throws `NEXT_REDIRECT` (`lib/actions/enforcement-errors.ts:55-56`).
- Inference, not independently reverified against Next internals in this lane: an uncaught server-action exception reaches the caller as redacted error-digest texture rather than a keyed ancillary outcome. The byte-verified part in this tree is the presence or absence of `throw error`/catch conversion.

Classification legend:

- **keyed** — the path redirects with a consumable outcome/refusal key or id.
- **silenced** — a mutation succeeds but no effective consumable keyed outcome reaches the operator.
- **digest** — an exception escapes without conversion to a keyed outcome.
- **keyed-discard** — a mutation/idempotency result is discarded, but the terminal path still carries a keyed uncertainty/refusal outcome; not strict silence.
- **non-outcome** — a helper derivation return; no mutation outcome exists at that return site.

## Catch-clause census — 10/10 byte-enumerated

| Catch | Action | Byte-verified behavior | Classification |
|---|---|---|---|
| `lib/actions/ancillary.ts:113-118` | `upsertAncillaryServiceAction` | keyed conversion for `activation_requires_approval` and `duplicate key` at `:114-115`; enforcement conversion at `:116`; unmatched rethrow at `:117` | keyed for recognized/enforcement refusals; digest residual for unmatched errors; **no fall-through** |
| `:246-250` | `recordAncillaryConsentEvidenceAction` | duplicate-key conversion `:247`; enforcement conversion `:248`; rethrow `:249` | keyed + digest residual; no fall-through |
| `:297-302` | `recordAncillaryConsentReconciliationAction` | external-reconciliation conversion `:299`; enforcement conversion `:300`; rethrow `:301` | keyed + digest residual; no fall-through |
| `:355-363` | `advanceAncillaryConsentVerificationAction` | four message-family conversions `:357-360`; enforcement conversion `:361`; rethrow `:362` | keyed + digest residual; no fall-through |
| `:430-434` | `recordContractorServiceElectionAction` | duplicate conversion `:431`; enforcement conversion `:432`; rethrow `:433` | keyed + digest residual; no fall-through |
| `:515-519` | `electOptionalServiceAction` | duplicate conversion `:516`; enforcement conversion `:517`; rethrow `:518` | keyed + digest residual; no fall-through |
| `:608-612` | `createAncillaryChargeEventAction` | duplicate conversion `:609`; enforcement conversion `:610`; rethrow `:611` | keyed + digest residual; no fall-through |
| `:715-719` | `assignRentalEquipmentAction` | overlap conversion `:716`; enforcement conversion `:717`; rethrow `:718` | keyed + digest residual; no fall-through |
| `:780-784` | `recordTaxComplianceFilingAction` | duplicate conversion `:781`; enforcement conversion `:782`; rethrow `:783` | keyed + digest residual; no fall-through |
| `:867-871` | `upsertInsuranceCoverageDetailAction` | duplicate conversion `:868`; enforcement conversion `:869`; rethrow `:870` | keyed + digest residual; no fall-through |

Census result: **zero catch clauses fall through without a keyed redirect or rethrow**. The digest residual in these catches is primarily machinery-failure texture; the enforcement conversion helper intentionally refuses to launder non-enforcement errors (`lib/actions/enforcement-errors.ts:54-55`), so those residuals are classified but not counted as discrete live-silence findings.

## Mutation-outcome return census — 17/17 byte-enumerated

| Return | Action/path | Terminal outcome evidence | Classification |
|---|---|---|---|
| `:111` | service upsert returns catalog id | missing-outcome guard `:120`; success redirect `?service=<id>` `:121`; page verifies `params.service` at `app/(authenticated)/ancillary-revenue/page.tsx:187,190` and renders success at `:226` | keyed |
| `:167` | price-version insert returns id | guard `:170`; redirect `?price=<id>` `:171`; page consumes/verifies at `page.tsx:188,191` | keyed |
| `:244` | consent evidence returns created/duplicate evidence id | guard `:252`; redirect `?consentEvidence=<id>` `:253`; page consumes/verifies at `page.tsx:179,182` | keyed |
| `:353` | verification returns approval-event id | guard `:365`; redirect `?consentVerification=<id>` `:366`; page consumes/verifies at `page.tsx:184,186` | keyed |
| `:399` | management election exact duplicate returns existing id | redirect `?election=<id>` `:437`; page consumes/verifies at `page.tsx:177,180` | keyed |
| `:425` | management election race returns raced id | same terminal `?election=<id>` `:437` | keyed |
| `:428` | management election insert returns id | same terminal `?election=<id>` `:437` | keyed |
| `:477` | contractor election exact replay returns `void` despite existing row | outer undefined check redirects `ancillary_error=election-retry-outcome-not-found` `:521`; portal copy says a record may already exist at `app/portal/page.tsx:39` and renders keyed/fallback refusal copy at `:143` | **keyed-discard**, moderate; not strict silence, not a current-request post-write |
| `:510` | contractor election race returns raced id | guard `:521`; success redirect `?ancillary=<id>` `:522`; portal consumes/verifies at `app/portal/page.tsx:84,86` and renders success at `:143` | keyed |
| `:513` | contractor election insert returns id | same terminal `?ancillary=<id>` `:522` | keyed |
| `:606` | charge insert returns id | guard `:614`; redirect `?charge=<id>` `:615`; page consumes/verifies at `page.tsx:173,175` | keyed |
| `:665` | financial-event insert returns id | guard `:668`; redirect `?financial=<id>` `:669`; page consumes/verifies at `page.tsx:189,192` | keyed |
| `:684` | rental-item upsert returns id | guard `:687`; redirect `?rentalItem=<id>` `:688`; page consumes/verifies at `page.tsx:193,200` | keyed |
| `:713` | rental-assignment insert returns id | guard `:721`; redirect `?rentalAssigned=<id>` `:722`; page consumes/verifies at `page.tsx:194,201` | keyed |
| `:778` | tax-filing insert returns id | guard `:786`; redirect `?tax=<id>` `:787`; page consumes/verifies at `page.tsx:196,203` | keyed |
| `:835` | maintenance-order upsert returns id | guard `:838`; redirect `?maintenance=<id>` `:839`; page consumes/verifies at `page.tsx:198,205` | keyed |
| `:865` | insurance upsert returns coverage id | guard `:873`; redirect `?insurance=<id>` `:874`; page consumes/verifies at `page.tsx:199,206` | keyed |

## Void-callback mutation paths — 6 byte-enumerated

| Callback | Terminal outcome | Classification |
|---|---|---|
| reconciliation callback `:266-296` | no id is returned; redirect is static `'/ancillary-revenue?consent_reconciliation=recorded'` at `:304` | **silenced post-write — severe** (finding F1) |
| cancellation callback `:530-568` | redirect `?electionCancelled=<electionId>` `:570`; page verifies cancelled state at `page.tsx:178,181` | keyed |
| authorization callback `:622-638` | redirect `?chargeAuthorized=<chargeId>` `:640`; page verifies authorized state at `page.tsx:174,176` | keyed |
| rental-return callback `:729-737` | redirect `?rentalReturned=<assignmentId>` `:739`; page verifies non-active state at `page.tsx:195,202` | keyed |
| tax-update callback `:799-808` | redirect `?taxUpdated=<filingId>` `:810`; page verifies row existence at `page.tsx:197,204` | keyed |
| contractor exact replay `:475-478` | bare `return;` at `:477`; terminal uncertainty key at `:521` | keyed-discard (finding F2) |

## Non-mutation helper returns — exhaustive remainder

These 14 return sites do not carry mutation outcomes, so they are not counted as live-silence findings. They are enumerated for byte-completeness and classified by the failure texture of the helper that contains them:

- `cents`: fallback `:22`, value `:25`; invalid input redirects keyed at `:24` — non-outcome/keyed validation.
- `percent`: fallback `:29`, value `:32`; invalid input redirects keyed at `:31` — non-outcome/keyed validation.
- `quantity`: fallback `:36`, value `:39`; invalid input redirects keyed at `:38` — non-outcome/keyed validation.
- `isoDateField`: value `:48`; invalid date uses keyed `ancillaryError` at `:47` — non-outcome/keyed validation.
- `existingDocumentObject`: empty-value void `:56`; invalid/missing object uses keyed `ancillaryError` at `:57` — non-outcome/keyed validation.
- `boundedPercent`: null `:62`, value `:65`; invalid input uses keyed `ancillaryError` at `:64` — non-outcome/keyed validation.
- `validElectionRequestKey`: value `:71`; malformed key throws at `:70` — non-outcome/digest validation, pre-write.
- `validConsentRequestKey`: value `:77`; malformed key throws at `:76` — non-outcome/digest validation, pre-write.
- `validateElectionInputs`: derived terms object `:193`; its refusal branches are keyed `ancillaryError` calls at `:175-191` — non-outcome/keyed validation.
- `requireSessionTokenHash`: token `:745`; missing token redirects `/login` at `:744` — non-outcome/keyed navigation.

The broader pre-write throw-refusal genus (including imported `requiredString`, which throws on absent input at `lib/form-data-validation.ts:17-20`) is adjacent but not counted here: this lane is mutation-outcome silence, and those throws occur before a mutation outcome exists.

## Findings

### F1 — SEVERE: reconciliation success is genuinely silenced after commit

Verified byte chain:

1. `recordAncillaryConsentReconciliationAction` calls `recordEvidenceReference` at `lib/actions/ancillary.ts:280-294` and only special-cases `status === 'conflict'` at `:295`.
2. `recordEvidenceReference` returns `{ status: 'created', id }` on insert (`lib/evidence/approval-primitives.ts:81-84`) and can return an existing id for exact duplicate retry (`lib/evidence/approval-primitives.ts:97-100`). Thus an outcome id is available to the caller.
3. The reconciliation callback ends at `lib/actions/ancillary.ts:296` without returning that id.
4. The action redirects to `/ancillary-revenue?consent_reconciliation=recorded` at `:304`: snake-case key plus literal non-UUID value.
5. The consumer reads only `params.consentReconciliation` and requires `isUuidString` at `app/(authenticated)/ancillary-revenue/page.tsx:183`; verification queries the evidence id at `:185`, and the success banner is conditional on that verification at `:226`.

Verified consequence: neither the snake-case parameter nor the literal `recorded` can satisfy the consumer. Inference limited to rendering logic: because the success banner is conditional and no other branch consumes `consent_reconciliation`, the operator receives no success outcome after the evidence write commits. This is a silenced post-write outcome and therefore severe. It also mis-handles exact idempotent replay: the existing id is available but discarded.

### F2 — Moderate: contractor exact replay discards an existing election id

Verified byte chain: when an exact matching election exists, `electOptionalServiceAction` enters the existing-row branch at `lib/actions/ancillary.ts:475-477` and executes bare `return;` at `:477`. The outer variable remains undefined, so `:521` redirects to `ancillary_error=election-retry-outcome-not-found` instead of the success path `:522`. The portal does render keyed copy for that error: `app/portal/page.tsx:39` says the outcome could not be determined and a record may already exist, and `:143` renders the copy/fallback.

Classification: **keyed-discard**, not strict live silence. It is not a post-write of the current request — the branch returns before inserting — but it discards the exact existing row id even though the race branch immediately below demonstrates the correct shape by returning `raced.rows[0].id` at `lib/actions/ancillary.ts:510`. Moderate outcome-opacity/repair finding, not severe.

### F3 — Moderate: eight no-catch mutation actions expose database refusals/failures as digest-texture outcomes

The following mutation actions call `withDbContext` without a local `try/catch` and therefore without `redirectOnEnforcementError` conversion:

1. `createAncillaryPriceVersionAction` — callback `:148-168`, terminal redirect `:171`.
2. `cancelContractorServiceElectionAction` — callback `:530-568`, terminal redirect `:570`.
3. `authorizeAncillaryChargeAction` — callback `:622-638`, terminal redirect `:640`.
4. `recordAncillaryFinancialEventAction` — callback `:651-666`, terminal redirect `:669`.
5. `upsertRentalEquipmentItemAction` — callback `:677-685`, terminal redirect `:688`.
6. `returnRentalEquipmentAction` — callback `:729-737`, terminal redirect `:739`.
7. `updateTaxComplianceFilingAction` — callback `:799-808`, terminal redirect `:810`.
8. `upsertMaintenanceServiceOrderAction` — callback `:828-836`, terminal redirect `:839`.

Verified fact: no keyed conversion exists on these error paths. Inference: uncaught database constraint/enforcement failures surface as digest-texture failures rather than actionable keyed refusals. Severity is moderate rather than severe because callback errors roll back under `lib/db.ts:72-74`; these are refusal/write-state legibility defects, not committed-write success silence. Each action path is counted as one finding, for eight findings.

## Non-findings explicitly ruled out

- No catch clause falls through into success: every inventoried catch ends in `throw error` (lines cited in the catch table).
- Static success redirects whose ids are target ids rather than newly returned insertion ids are still keyed where the page verifies the mutated state: cancellation (`page.tsx:181`), authorization (`:176`), rental return (`:202`), and tax update (`:204`).
- The management page now carries an outcome-uncertain key set including all `*-outcome-missing` keys at `app/(authenticated)/ancillary-revenue/page.tsx:104-121` and a generic unmapped-key warning branch at `:226`; those rendering-copy truths are outside this lane except where a server action emits no consumable key at all.
