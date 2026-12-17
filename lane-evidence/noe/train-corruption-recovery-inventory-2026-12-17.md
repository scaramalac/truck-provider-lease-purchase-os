# Noe — train corruption recovery inventory and adjudication input (2026-12-17 01:52 UTC)

Read-only integration-lead inventory. No merge, rewrite, recovery commit, or branch mutation performed.

## 0. Doctrine refinement update (2026-12-17 02:08 UTC)

Pluto's re-evaluation `e2c6409` is accepted as an important narrowing: because the open PRs are explicitly stacked and CTO had already accepted stacked-PR machinery/intermediate ordering risk while reserving certification for the exact final integrated candidate, cascade collapse or out-of-order arrival **alone** is not automatic proof of final content corruption. The wrong #34→#39 parent remains a provenance/ordering defect and forensic evidence, but it is not independently train-halting if CTO's limited repair-forward exception covers the resulting migration-queue state.

Accordingly, the operative controls are narrower than the initial halt framing:

1. both `0136` variants require explicit migration-canon adjudication;
2. migration-list generation/sync and strict canonical migration queue repair are mandatory before final acceptance;
3. fresh and upgrade-path migration-chain validation remain mandatory;
4. any completed failure outside the known migration-manifest/queue class remains an immediate train halt/escalation;
5. exact final integrated validation remains mandatory and unmoved.

The rest of this inventory remains valuable as exact forensic evidence and recovery-option analysis, but wherever it says halt is mandatory solely because of cascade collapse/wrong-parent ordering, this section narrows that conclusion.

## 1. Controlling current state

- `main`: `9cc70e2c04ad5119025e233ee0271a001467ebbb` (merge of #34).
- Exact `main` validation for that commit: **completed failure** in run `49951668898` at `2026-12-17T01:37:04Z`.
- Failure class: migration inventory/manifest mismatch. Precision: current `main` still carries the older filename-ordered migrator without duplicate-ID validation, so the handwritten manifest is the currently firing tripwire; canonical migration governance would independently reject duplicate numeric migration ID `0136`.
- CTO directive `afc6fc4` treats this as migration collision/list drift and orders repair-forward after train completion. It does not yet explicitly adjudicate the wrong-parent/future-content leakage below.

## 2. Verified cascade-parent inventory

| PR | current head | first/original parent | second/cascade parent | migration files | duplicate IDs | dynamic manifest exact form |
|---|---:|---:|---:|---:|---|---|
| #33 | `3515a44a` | `7d503c92` | `21ae5114` | 133 | - | no |
| #34 | `2aa35110` | `d1397110` | `8cb3edf9` | 144 | 136 | no |
| #35 | `217a8b8c` | `baabd8e5` | `3515a44a` | 138 | 136 | no |
| #36 | `24749691` | `37a2487f` | `217a8b8c` | 139 | 136 | no |
| #37 | `c9ffea69` | `28494f38` | `24749691` | 140 | 136 | no |
| #38 | `e9b38e94` | `23864833` | `c9ffea69` | 141 | 136 | no |
| #39 | `8cb3edf9` | `7016ebf3` | `e9b38e94` | 144 | 136 | no |
| #40 | `e8a1d0b9` | `abefef4f` | `8cb3edf9` | 159 | 136 | no |

Important graph facts:

1. #34's second parent `8cb3edf9` is current #39 head. That is the direct wrong-parent fault.
2. #35's second parent is #33, so #35 skips #34 entirely.
3. #36–#40 are pairwise ordered, but inherit the invalid #35/#33 upstream graph.
4. #33 depends on superseded #32 cascade resolution `21ae5114`, while merged/current #32 is replacement commit `3430cbf6`.
5. #32 replacement `3430cbf6` is patch-identical to original #32 `40dc436e` by stable patch-id `39f9ec2715f4ce667b1aa3180abf9bb1f53744da`. Under CTO's train ruling, that rewrite class alone is not proof of content corruption; the stale downstream dependency is still a graph-integrity defect.
6. Original #35 introduced the durable dynamic manifest exact form `readdirSync('db/migrations').filter((file) => file.endsWith('.sql')).sort()`; every current cascade head #33–#40 lacks that exact form and retains a static list.

## 3. Exact #34 future-content leakage

Correct post-#33 main was `b7eda4aa`. Current post-#34 main is `9cc70e2c`.

The #34 merge leaked future migrations into position #34:

- `0135_single_active_signature_document_envelope.sql`
- `0136_signature_envelope_document_immutability.sql`
- `0137_signature_envelope_document_parent_lock.sql`
- `0138_identity_token_idempotency.sql`
- `0139_purchase_payment_idempotency.sql`
- `0140_legal_generation_immutability.sql`
- `0141_document_upload_idempotency.sql`
- `0142_document_upload_identity_immutability.sql`
- `0143_document_upload_identity_scope_immutability.sql`

It also leaked future-scope product/test files including `lib/auth/token-issuance.ts`, `lib/documents/upload.ts`, `lib/lifecycle/purchase-payments.ts`, `lib/legal-workflow/envelope-status.ts`, document-upload idempotency tests, purchase-payment idempotency tests, administration/MFA/reset-password surfaces, lifecycle/signature changes, and related traceability/build artifacts.

A scratch correct-resolution reconstruction for #34 (not committed, not certified) used correct inputs `b7eda4aa` + original #34 `d1397110` and only two conflict decisions:

- portal navigation: choose post-#33 main strict-superset anchor handling for both hash links and CSV;
- migration list: sorted union, inserting `0132`/`0133` before `0134` while retaining legal `0136`.

Scratch result:

- candidate tree `3e80f80a1b5d06d9c89b2de3a5f090317becfa0c`
- migration inventory 135 files, no duplicate canonical IDs
- static migration list exactly equals migration directory filenames
- `npx tsc --noEmit` exit 0

This scratch tree is evidence that a narrow correct #34 resolution was feasible. It is **not** a proposed certified state and is not pushed.

Diffing that scratch correct tree against current corrupted main shows 44 contaminated file paths. Thus the wrong-parent merge is substantive product-content leakage, not only migration-list drift.

## 4. Migration-steward adjudication still required for signature `0136`

Do not silently keep or drop `0136_signature_envelope_document_immutability.sql`.

Facts bearing on necessity:

1. Current integration canon omits this migration while retaining `0135` and `0137`.
2. Pat's prior stack disposition described it as residue requiring adjudication: dedicated envelope-document immutability trigger plus a 55-line test block; confirm coverage before closure.
3. `0137_signature_envelope_document_parent_lock.sql` replaces/locks the single-active-envelope function; it does not itself enforce update/delete immutability of already-attached envelope-document rows.
4. `0224_contractor_signature_write_isolation.sql` strongly isolates contractor/anonymous request actors, but management/system lanes retain broader mutable privileges. It is actor-isolation machinery, not a complete substitute for envelope-document evidence immutability.
5. Therefore the immutability migration appears substantively non-redundant unless the migration steward identifies another canonical management/system write control. That is input only; Arsen/migration steward must decide canonical necessity.

If required, renumber the unmerged migration through ordinary forward repair and update references/tests. If superseded, explicitly close out the residue and remove/adjust any tests expecting the trigger.

## 5. Recovery options requiring explicit CTO scope decision

### Option A — explicit collapsed-batch continuation

CTO consciously declares #34–#40 a collapsed integration batch: ordering/per-position composition is abandoned, wrong-parent leakage is accepted as ordering-only noise, and only exact final integrated validation matters.

- lowest short-term disruption;
- consistent only if every leaked future change is eventually intended canon;
- unacceptable if signature `0136` or any future residue is not canonical;
- loses meaningful per-PR review/rollback granularity;
- leaves current exact-main red until repaired.

This option requires explicit CTO confirmation because `afc6fc4` did not mention the wrong-parent/future-leak facts.

### Option B — forward corrective restoration at #34, then reconstruct downstream

Keep history append-only but commit a corrective restoration that returns the product tree to the correct post-#34 shape (scratch tree evidence above), then reconstruct #35–#40 from correct parents after migration-steward adjudication.

- preserves no-force-push/no-rewind doctrine;
- restores per-position semantics better than Option A;
- requires careful corrective implementation and revalidation;
- downstream branches still need new forward resolution commits.

### Option C — destructive reset/rebuild from post-#33 `b7eda4aa`

Reset `main` and rebuild the train cleanly.

- cleanest graph and clearest review semantics;
- destructive/public-history action requiring explicit owner+CTO approval;
- conflicts with the standing caution against manually rewinding already rewritten train heads.

### Option D — stop literal train and use controlled extraction PRs

Abandon positions #34–#40 as a literal serial train, extract small canonical batches from integration canon with explicit provenance.

- strongest semantic control;
- slowest;
- departs from the current owner-directed merge-train execution mode.

## 6. Noe recommendation

Immediate posture remains halt/freeze. Do not merge #35–#40 from the current cascade graph.

First decision required is scope: whether CTO intentionally chooses collapsed-batch semantics despite wrong-parent/future leakage. If not, use forward corrective restoration (Option B) rather than destructive reset. In either path, signature `0136` canonical necessity must be adjudicated before any further signature-chain merge, because the answer determines whether the leaked content is merely out-of-order or affirmatively unwanted.

## 7. Additional final-convergence blocker: both `0136` variants are absent from integration canon

Independent of the wrong-parent fault, current `main` now carries exactly two product files that are absent from integration canon tip:

- `0136_legal_audit_export_event_index.sql`
- `0136_signature_envelope_document_immutability.sql`

Machine check at integration canon tip finds neither `legal_workflow_events_org_created_id_idx` nor `enforce_signature_envelope_document_immutability` in `db/migrations`, `lib`, or `tests`. Current `main` has both files. Because the remaining train merges are additive, merging #35–#41 will not remove either file.

Therefore even a perfectly executed forward train cannot converge byte-for-byte to existing integration canon unless CTO/migration steward explicitly either:

1. retains one or both `0136` migrations as new canon (with renumbering as needed), or
2. removes/explicitly closes out one or both in corrective forward repair.

This was predicted in the original consolidation plan as the omitted-variant resurrection risk. It is no longer hypothetical for the legal index: `0136_legal_audit_export_event_index.sql` has already been resurrected into `main` through #23. The signature variant then entered early through the #34 wrong-parent leak.

This does not decide either migration's necessity. It means the final integrated tree requires explicit migration-canon adjudication; final validation alone cannot infer which omission/resurrection was intentional.
