# DANA — shared-approval-event supporting-control delta verification (2026-12-19)

**Lane:** Dana
**Repository/branch:** `scaramalac/truck-provider-lease-purchase-os`, `devin/phase11-ancillary-election-consent`
**Evidence HEAD at verification:** `fd0e0d5e9cee800fa60bd5966270f43b6754e733`
**Docs commit under review:** `4208d777` — `docs(technical-writer): correct shared approval-event primitive semantics`
**Canon refresh:** latest CTO artifact remains `vpk-v4-scope-adjudication-2026-12-19.md`; intervening remote movement was lane-evidence-only, including oracle/control-floor corroboration traffic. It does not change these documentation facts or Dana's freeze posture. Canonical-LF hashing is used.
**Evidence posture:** additive lane evidence only; no product files modified or committed by Dana
**Result:** the repaired supporting-control row is **partially corroborated in bounded static/pure scope, but materially incomplete and in at least one respect false**. The `approval_events` primitive, exact-stage-lineage machinery, chain-serialization indexes, canonical helper mechanics, and the three named production adoption modules are real. However, the row and writer artifact omit numerous integration-tip enforcement layers that materially define current behavior; the writer artifact's exact adoption-call-site inventory is false; and the row's claim that Datatruck import test suites cover the concrete adoption chain is false/overbroad because the only committed batch-state test exercises a master-data-only batch with `freightCount` zero and the only freight-row test is invalid/unprocessed. Database runtime behavior remains locally **INCONCLUSIVE**. This is traceability verification only and causes **no CO01–CO20 matrix upgrade**.
**Binding-use boundary:** Windows-produced Dana evidence is development/fast-follow evidence only and is non-certifying under the CTO Linux pivot.

## 1. Purpose and scope

This tranche verifies the repaired `Shared approval-event primitive` supporting-control row in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md`. It does not certify production approval security, does not execute a live deployment, and does not re-open the full CO01–CO20 matrix. The verification question is whether the row's implementation, validation-evidence, adoption, caveat, and absence claims accurately describe the repository surface at integration tip.

Exact row identity at evidence HEAD:

- row text bytes: **2,284** canonical-LF bytes
- row SHA-256: `6ad1ccdc8ad5458d6305c94004d2c6d1269ac3719cd7f8bf646e3b861ae9940a`
- row occurrence count: exactly one, at matrix line 56
- matrix cells: four non-empty table cells
- CSV counterpart: none; this is a supporting-control row, and `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` correctly remained untouched
- product/docs diff since `4208d777`: **zero non-lane files**; therefore the adoption/test inventory facts below are facts about the tree the writer audited, not later drift

## 2. Evidence-semantics controls applied

- **Static probe PASS** means the exact enumerated source/test-content controls passed. In this probe several controls deliberately measure documentation defects; probe PASS therefore means the measurement machinery succeeded, not that the row is fully truthful.
- **Pure Vitest PASS** means pure/static adjacent scope only.
- **DB environment failure** is **INCONCLUSIVE**, not a product failure, because tests failed before database assertions for missing local migration/runtime credentials.
- **Zero-hit absence scan** means zero hits under the declared exact invocation/path needles; it is bounded evidence, not mathematical proof under every indirect alias.
- **Traceability corroboration** is not implementation certification and not production authorization.

## 3. Executed evidence

| Evidence item | Result | Scope boundary |
|---|---|---|
| Positive/static probe `probe-shared-approval-event-delta-positive.mjs` | **PASS — 10/10 groups, 80/80 boolean controls** | Static development evidence only. Covers row identity, migration `0144`, exact lineage migrations, `0152` serialization, helper semantics, adoption inventory, later/omitted dependency migrations, test inventory, bounded broader-domain absence, and precision boundaries. |
| Static inventory scan | **PASS as scanner-internal control — 492 implementation files, 198 test files, 208 docs files scanned** | Exact-needle static scan only. |
| Pure adjacent Vitest: `ancillary-terms`, `rob-ancillary-default-exclude`, `rob-ancillary-scope-totals`, `settlement-proration` | **PASS — 4/4 files, 23/23 tests** | Pure ancillary/settlement arithmetic and disclosure/canonicalization scope only; does not execute approval-event database behavior. |
| DB-attempt Vitest: `evidence-approval-primitives`, `ancillary-settlement-cycle`, `correction-action-permission-boundary`, `datatruck-import-state` | **16/16 environment-failed before DB assertions** | Local `MIGRATION_DATABASE_URL`/database estate absent. Database retry, uniqueness, validation, permission, RLS, chain-serialization, and adoption behavior remain INCONCLUSIVE, not product failures. |
| Traceability Vitest: `phase11-legal-manifest`, `phase12-traceability` | **PASS — 2/2 files, 31/31 tests** | Static traceability consistency only. |
| `npm run typecheck` | **PASS** | Compile-time type consistency only. |
| `npm run validate:migration-list` | **PASS — 244 migrations synchronized** | Inventory consistency only; not migration execution. |
| `npm run validate:phase12` | **PASS — 175 requirements** | Structural validator only; totals unchanged because no CSV counterpart exists. |
| `npm run validate:legal` | **PASS — 49 documents, 185 decision rows, execution blockers preserved** | Static legal-package validation only. |
| `npm run validate:integration-contracts` | **PASS** | Synthetic/mock-only integration-contract validation; no production provider connectivity. |

## 4. Positive corroboration findings

### 4.1 Migration `0144` primitive surface

Migration `0144` statically corroborates the core primitive:

- creates `approval_events` with organization scope, typed subject types, nine approval scopes, and ten lifecycle event types (`prepared`, `submitted`, `reviewed`, `approved`, `rejected`, `verified`, `posted`, `corrected`, `reversed`, `superseded`);
- enforces SHA-256-shaped `event_payload_hash` format and idempotency-key format checks;
- requires decision reasons for reviewed/approved/rejected/corrected/reversed events in its initial shape;
- uses organization-composite foreign keys for evidence references and prior approval events;
- installs append-only update/delete prevention;
- enables and forces row-level security;
- initially validates that actors are active organization members.

This corroborates the existence of a real database-backed approval-event primitive. Runtime enforcement remains locally INCONCLUSIVE.

### 4.2 Exact-stage-lineage migrations exist

Migrations `0146`, `0149`, and `0150` are present and materially match the row's compressed stage-lineage description:

- prepared/submitted root events cannot reference prior events;
- non-root lifecycle transitions require exact prior-event lineage;
- review must reference prepared/submitted lineage and use an actor distinct from the preparer;
- approval decisions require exact review lineage and actors distinct from reviewer and preparer;
- posting/verification requires exact approval lineage;
- correction/reversal must reference approved/verified/posted events;
- supersession must reference decided/posted events;
- migration `0150` corrects the root-event guard so prepared/submitted events do not dereference a missing prior-event record.

These are positive static corroborations only.

### 4.3 Migration `0152` chain-serialization machinery exists

Migration `0152` statically creates:

- `approval_events_single_root_idx` on `(organization_id, subject_type, subject_id, approval_scope)` for prepared/submitted root events;
- `approval_events_prior_event_consumed_idx` on `(organization_id, prior_event_id)` where a prior event is present;
- actor-isolation evidence policies closing the prior contractor OR-boundary shape.

No later migration drops either approval-chain index. Structurally, these unique indexes support the row's chain-nonbranching claim. However, the local evidence does not execute concurrent database transactions; actual concurrency behavior remains DB-inconclusive on this host.

### 4.4 Canonical record helper mechanics

`lib/evidence/approval-primitives.ts` statically corroborates:

- local approval idempotency-key format validation;
- canonical payload construction covering subject/scope/event/actor/evidence/prior/key/source/decision metadata;
- `on conflict do nothing` insertion;
- duplicate lookup by the current operation-scoped identity `(organization_id, subject_type, subject_id, approval_scope, idempotency_key)` rather than by event type;
- payload-hash equality for exact retry;
- distinct `approval.event_duplicate_retry` and `approval.event_idempotency_conflict` audit actions;
- `approval.event_recorded` audit for created rows;
- helper actor types restricted to `system` or `management`.

This corroborates canonical retry/conflict helper mechanics in static source scope.

### 4.5 Named production adoption exists

Production-source adoption exists in exactly three non-helper `lib/` modules:

- `lib/actions/ancillary.ts` — one direct `recordApprovalEvent(db` call site for evidence-scope consent/custodial verification, with prior-stage lookup and management actor context;
- `lib/actions/settlements.ts` — two direct call sites: pass-through settlement-line correction approval at line 621 and legacy classification-confirmation charge-event approval at line 686;
- `lib/integrations/datatruck-import.ts` — three direct call sites: submitted at line 422, reviewed at line 499, and approved at line 536.

The settlement call sites use financial approval permissions and exact prior lifecycle lookup. The Datatruck implementation contains uploader/reviewer/approver independence checks. Runtime execution remains DB-inconclusive locally.

### 4.6 Primitive-test inventory is partly truthful

`tests/unit/evidence-approval-primitives.test.ts` statically contains the claimed primitive coverage:

- exact predecessor-stage lineage;
- actor distinctness from preparer and reviewer;
- high-impact typed evidence and scope-relevant evidence negatives;
- operation-scoped key reuse conflict;
- exact retry returning duplicate;
- sequential second-root and sibling-review conflicts;
- correction lineage;
- append-only update denial;
- circular-proof rejection and external reconciliation verification.

The row's primitive-test inventory is therefore materially accurate as a static inventory. All of these tests are DB-dependent and locally INCONCLUSIVE.

### 4.7 Broader legal/dispute/audit adoption absence is bounded-corroborated

A bounded exact invocation scan found:

- production direct adoption confined to `lib/actions/ancillary.ts`, `lib/actions/settlements.ts`, and `lib/integrations/datatruck-import.ts`;
- no direct `recordApprovalEvent(db` production adoption in legal/dispute/audit-named surfaces;
- no committed legal/dispute-named test directly invoking the helper;
- the only other direct SQL insertion of `approval_events` is a negative test in `evidence-approval-primitives.test.ts` itself.

This corroborates the narrower legal-workflow/dispute absence sentence under those exact needles. “Broader financial domains” remains an ambiguous phrase because settlement correction is itself financial-domain adoption; Dana reads it as broader financial adoption beyond the named settlement-correction flows.

## 5. Material documentation-truth defects

### 5.1 Datatruck test-suite coverage claim is false/overbroad

The row claims: “ancillary, settlement correction-permission, and Datatruck import test suites cover the concrete adoption chains.”

That is not true for the Datatruck freight approval-event adoption chain at integration tip:

- `tests/unit/datatruck-import-state.test.ts` is the only committed test file invoking the Datatruck batch functions.
- Its positive review/approval test is expressly **master-data-only** and expects `processed.freightCount`, `reviewed.freightCount`, and `approved.freightCount` all to be zero. Because there are no freight rows, the loops containing the `recordApprovalEvent` reviewed/approved calls never execute.
- Its only freight-row test uses an invalid freight row, expects validation failure, rejects processing, and verifies zero import rows.
- No other committed test file invokes `processDatatruckImportBatch`, `reviewDatatruckImportBatch`, or `approveDatatruckImportBatch`.

Therefore no committed test demonstrates the Datatruck submitted/reviewed/approved approval-event chain that the row cites as concrete adoption. This is not merely missing runtime evidence on Dana's host; it is a static test-inventory defect in the row.

### 5.2 Writer artifact exact adoption inventory is false

The technical-writer artifact states that exact call sites are:

- `lib/actions/ancillary.ts` — **2 sites**;
- `lib/actions/settlements.ts` — **3 sites including legacy classification confirmation at lines 681/706**;
- `lib/integrations/datatruck-import.ts` — submitted/reviewed lifecycle at lines 422/499.

Static counts at the same tree show:

- ancillary: **1** direct `recordApprovalEvent(db` call site, not 2;
- settlements: **2** direct call sites, not 3;
- Datatruck: **3** direct call sites, including the approved-stage call at line 536 omitted from the artifact inventory.

The cited settlement lines 681/706 are inside evidence-purpose/artifact-insertion context, not additional `recordApprovalEvent` call sites. Because there were zero non-lane product changes after `4208d777`, this false inventory existed in the writer artifact at authoring time; it is not later drift. The row itself avoids exact counts and its named adoption modules are correct, but the repair artifact's “verified by exact call sites” claim is not accurate.

### 5.3 The row omits integration-tip enforcement layers that materially define current behavior

The row names `0144`, `0146`, `0149`, `0150`, and `0152`, but the current approval/evidence enforcement surface is materially shaped by additional migrations. Examples, not an exhaustive list:

- `0147`/`0148` bind controlled approval/evidence actor attribution to authenticated database context and correct helper schema resolution;
- `0158` adds scope-relevant evidence-type validation for high-impact approvals;
- `0158z` changes idempotency keys to operation-scoped across lifecycle stages, adds lineage metadata bounds, prohibits circular evidence proof, and removes the evidence scope from the separate typed-evidence high-impact list;
- `0172`–`0186` build the custodial-consent verification/reliance surface, including current-verification reliance, actor independence, external reconciliation evidence, chain-leaf semantics, invalidation/quarantine, and verified-event decision reasons;
- `0189`, `0205`, `0207`, `0211`, and `0214` add scope-specific lifecycle permission requirements and fail-closed permission mapping;
- `0206` adds financial approval leaf-lineage currency;
- `0221`, `0223`, and `0231` add runtime privilege governance, role-derived/contractor-aware actor identity binding, and security-definer permission-resolver execution alignment;
- `0222` adds the pass-through correction-governance surface on which the named settlement-correction adoption depends.

The row does not claim literal exhaustiveness, but its header is “Actual implementation at integration tip.” Omitting these layers materially understates and in places misstates the current control surface. This is the same class of integration-tip incompleteness found in the typed-evidence row, but broader here because the approval primitive is relied on by the verification/reliance machinery itself.

### 5.4 High-impact-evidence and decision-reason wording is stale/compressed

Two wording boundaries follow from the omitted layers:

- In `0149`/`0150`, the high-impact typed-evidence list still included the evidence scope. At integration tip, `0158z` excludes evidence-scope approvals from that separate typed-evidence requirement and instead relies on the evidence subject plus external reconciliation/verification machinery. The row's unqualified “high-impact approvals require typed evidence” does not reflect that carveout.
- Migration `0176` adds a decision-reason requirement for `verified` events. The row's initial-migration wording names review/decision/correction events but omits verified events, making the current decision-reason surface incomplete.

These are not denials of the controls; they are stale integration-tip descriptions.

### 5.5 Actor-binding wording omits permission and authenticated-context requirements

The row says actors are active organization members bound at the database layer. That condition remains present in the final validation function, so the sentence is true as far as it goes. It is materially incomplete because current enforcement also requires:

- a migration-versioned approval-scope/event permission mapping;
- the actor to hold the required lifecycle permission, failing closed when unmapped or missing;
- controlled actor identity to match authenticated database user context for management/contractor lanes;
- runtime privilege/definer alignment introduced in later migrations.

A canon consumer reading only the row would miss the separation-of-duty authority layer entirely.

### 5.6 Chain-serialization claim is structurally supported but not concurrency-proven locally

The unique-index machinery is real, and sequential negative tests attempt a second root and sibling review. However, the committed primitive test does not itself execute concurrent database transactions, and Dana's local DB attempt is environment-inconclusive. The static structure supports the nonbranching claim, but neither the row nor this report should treat concurrent behavior as locally execution-proven.

### 5.7 Repair-pass completion milestone is not clean

The writer artifact says this row completes all 37 main rows and all 3 supporting-control rows in the reconciliation pass. Mechanically, this was the final unrepaired row. Substantively, because the artifact contains false exact adoption counts and the row contains a false/overbroad Datatruck test-coverage claim plus material integration-tip omissions, the reconciliation pass cannot be treated as cleanly complete without a corrective documentation repair.

## 6. Matrix impact

**No CO01–CO20 matrix impact.**

The final consolidated classification remains:

- **0 satisfied**
- **9 verified-gap:** CO01–CO04, CO06–CO10
- **1 current-horizon-inapplicable:** CO05
- **10 blocked:** CO11–CO20

This supporting-control row does not itself close any objective. It affects documentation-truth quality for shared approval primitives relied on by financial/legal controls, but it does not upgrade implementation completeness.

## 7. Canonical-LF artifact index

Hashes below are SHA-256 over artifact bytes after CRLF-to-LF normalization. They are content hashes, not claims of certification. The report itself is not included in this table to avoid self-reference; its post-push canonical hash is recorded in Dana heartbeat evidence.

| Artifact | Canonical-LF SHA-256 | Bytes |
|---|---:|---:|
| `lane-evidence/dana/probe-shared-approval-event-delta-positive.mjs` | `03f99561d3cf442ae7c7af65ca890eed0369a962beadd761018efe8e80a7848d` | 26524 |
| `lane-evidence/dana/probe-shared-approval-event-delta-positive-output.json` | `716457d6e2211ef9693045c0a89e638d89153d1cf83c1be4026762873502d439` | 8756 |
| `lane-evidence/dana/probe-shared-approval-event-delta-positive-run.txt` | `f79fb2d1c77701f82664014721e8683be83c9fbd8c2183d240ad4a2b8280f2c1` | 2428 |
| `lane-evidence/dana/approval-static-scan.txt` | `f7f59759abd56795e25d3ca3334664b70b7628a017cd4abb5e5ff13caf3a37c6` | 551 |
| `lane-evidence/dana/approval-pure-vitest-run.txt` | `60c97ed5bcd1bb39c5476154a3a64b3105ff605384dba9f284173ae572debb38` | 199 |
| `lane-evidence/dana/approval-db-attempt-vitest-run.txt` | `c5096d42bbd6a3e667a8fe4aabdbebab33507e976bdd51885b4fbff3dc9a16bb` | 19846 |
| `lane-evidence/dana/approval-traceability-vitest-run.txt` | `133d2cd3797dac72093817f0baf15dc5959702b5daaee017d08ce433b6a98005` | 200 |
| `lane-evidence/dana/approval-typecheck-run.txt` | `09175a6a64fd2ceafeb3fd885fda3882ccfe2c1f20a834fa1ad73b6b10ba0809` | 75 |
| `lane-evidence/dana/approval-migration-list-run.txt` | `d0b1c563ee72fac73a42a88f0143a94e6722d1bcb29001d8cc6dc714ced4ce3a` | 305 |
| `lane-evidence/dana/approval-phase12-validation-run.txt` | `d2181c51ff07aa3e1ee2fe0d37ff84e7f9f5f6cec32349d87fde67e662a41e78` | 376 |
| `lane-evidence/dana/approval-legal-validation-run.txt` | `b0eb4161c9410100c437f1c7b66a916330d443b8ed2d7cdee42960d33d242df9` | 194 |
| `lane-evidence/dana/approval-integration-contracts-run.txt` | `5b09b9d5ab5bdee4be13c2cda751dd9325406e3d988d476d39cb98d7ac7559cc` | 7088 |
| `lane-evidence/dana/approval-delta-artifact-hashes-canonical-lf.json` | `85b0289af76c8e14302ace068e81b72fd4b0ad0e7b36f20651aa982b1beb189d` | 2016 |

## 8. Final verdict

**Shared-approval-event supporting-control row: PARTIALLY CORROBORATED in bounded static/pure scope, but MATERIALLY INCOMPLETE and FALSE/OVERBROAD in its Datatruck test-coverage claim.**

Dana records:

- **migration `0144` primitive surface:** PASS in static migration scope; runtime INCONCLUSIVE;
- **listed `0146`/`0149`/`0150` exact-lineage layers:** PASS in static migration scope; runtime INCONCLUSIVE;
- **`0152` chain-serialization machinery:** PASS in static migration scope; concurrent runtime INCONCLUSIVE;
- **canonical approval helper retry/conflict mechanics:** PASS in static source scope; runtime INCONCLUSIVE;
- **named ancillary/settlement/Datatruck production adoption:** PASS in static production-source scope; runtime INCONCLUSIVE;
- **primitive-test inventory:** substantially PASS in static source scope; execution INCONCLUSIVE locally;
- **Datatruck adoption-chain test inventory:** **FAIL** — no committed test exercises the freight submitted/reviewed/approved approval-event chain;
- **writer artifact exact call-site inventory:** **FAIL** — ancillary/settlement counts are false and the Datatruck approved-stage call is omitted;
- **integration-tip migration completeness:** **FAIL/materially incomplete** — actor binding, scope-relevance, operation-scoped keying, circular-proof/external-reconciliation verification, permission registry/fail-closed enforcement, reliance/invalidation, correction governance, and runtime privilege/definer layers are omitted;
- **broader legal/dispute/audit adoption absence:** corroborated under bounded exact scan;
- **CO01–CO20 matrix classification:** unchanged.
