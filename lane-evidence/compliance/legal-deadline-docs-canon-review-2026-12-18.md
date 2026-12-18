# Compliance canon review — legal deadline engine documentation-semantics repair

Date: 2026-12-18
Lane: compliance
Review posture: evidence-only legal/canon review
Reviewed integration head: `f2cebeffe281e222141bafe1928db3c1a41cb511`
Reviewed documentation commit: `3b7eacf80b964d970cd1283b22caa2c792059e7d`
Reviewed commit parent: `d99fe66f6f0521b9db9f5f97327241d1f43a187a`
Reviewed commit subject: `docs(technical-writer): correct legal deadline engine semantics`

## 1. Verdict

**PASS as documentation-truth repair, with the same newline-provenance caveat identified in the financial/accounting review.**

The technical-writer repair materially improves the `P11-031 Legal deadline engine` row. Independent Compliance inspection corroborates the central facts: migration `0106` creates only an unused legal-deadline schema primitive; no migration, seed, service, action, route, scheduler, job, or committed test writes or computes `legal_deadlines`; `/legal-workflows` displays only an open-row count; the manifest still lacks a counsel-approved deadline matrix; and adjacent contract-input, escrow-refund, ancillary-tax, and operational-workflow deadline behavior is not the Phase 11 legal deadline engine.

Keeping `P11-031` classified as `Missing` with release-candidate blocker `yes` is truthful.

This verdict is documentation-truth only. It is **not** approval of deadline-engine implementation, counsel deadline sufficiency, escrow refund compliance, contract-generation correctness, notification compliance, or release readiness. It does not authorize implementation, migration, schema change, product-code change, legal-source edit, generated-document revision, database mutation, batch landing, freeze bypass, or production use.

## 2. Reviewed artifact identities and scope

Canonical LF identities at the reviewed commit:

| artifact | canonical LF bytes | canonical LF lines | SHA-256 |
|---|---:|---:|---|
| `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` | 48,858 | 66 | `dbd865a416ff4b9d3fede96b80dc7e0baee3b874e3bdecbce03dc6281fee307d` |
| `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` | 167,042 | 176 | `56f97f606fc734f9acf3447420dd5084fa72369726d5086dc062f1029dbe1a1b` |
| `lane-evidence/technical-writer/legal-deadline-engine-semantics-repair-2026-12-18.md` | 8,652 | 88 | `c0b7c003496595da2b68be4f5ab552b8aabd7b253bd99512843c8f3b6c30bf7b` |

The reviewed commit changed exactly:

- `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md`
- `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`
- `lane-evidence/technical-writer/legal-deadline-engine-semantics-repair-2026-12-18.md`

It touched zero paths under `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/`.

Aggregate CSV classification counts were unchanged at 175 requirements / 84 `Implemented but not independently verified` / 54 `Partially implemented` / 5 `Missing`. The `P11-031` row remains unchanged at the reviewed integration head.

## 3. Independent source-truth findings

### 3.1 `legal_deadlines` schema primitive — corroborated

Migration `0106` creates `legal_deadlines` with:

- organization linkage;
- required workflow-instance linkage;
- optional required-document-instance linkage;
- free-text `deadline_type`;
- `due_at timestamptz`;
- status constrained to `open`, `met`, `overdue`, `waived_not_permitted`, or `cancelled`;
- a blocking boolean;
- JSON evidence;
- timestamps;
- composite organization-scoped foreign keys;
- an organization/due/status index.

The table is included in the migration's management/system RLS loop. Exact-source inspection found no separate contractor read policy for `legal_deadlines`.

### 3.2 Exact negative writer/engine boundary — corroborated

Compliance scanned controlled TypeScript, SQL, JSON, JavaScript, and script surfaces under `app/`, `lib/`, `db/`, `tests/`, `scripts/`, and `legal-package/`. The token `legal_deadlines` occurs only in:

1. `db/migrations/0106_legal_workflow_foundation.sql`; and
2. `app/(authenticated)/legal-workflows/page.tsx`.

The only application use is the command-center summary count:

`(select count(*)::text from legal_deadlines where organization_id=$1 and status='open') "openDeadlines"`

No seed, service, action, route, scheduler, job, migration writer, or committed test inserts, updates, computes, transitions, escalates, blocks, or otherwise processes a `legal_deadlines` row. The technical-writer statement that the count is structurally zero in ordinary application operation is therefore accurate, while manual database manipulation could still create rows that the count would display.

### 3.3 Command-center surface — corroborated

`/legal-workflows` displays the count in a metric card labeled `Deadlines` with detail text `deadline engine foundation present`. It does not implement a deadline queue, detail page, contractor interface, escalation view, blocking-action surface, waiver governance surface, or deadline evidence chain. The row correctly treats this as an unused schema/dashboard primitive, not an engine.

### 3.4 Manifest posture — corroborated

The legal manifest contains exactly 49 document entries. All 49 have `legalDeadline` equal to `pending counsel-approved deadline matrix`. For `expirationRequirement`, exactly 48 say `not currently specified; pending legal retention/deadline matrix`; only `Insurance Elections and Certificates` says `insurance/policy expiration must be tracked`.

This corroborates the documentation's counsel-matrix dependency. There is no machine-consumable counsel-approved legal deadline matrix from which an engine could calculate authoritative deadlines.

### 3.5 Adjacent contract deadline inputs are not an engine — corroborated

Contract input validation requires `contractualDeadlines` and specifically requires `payment_due`, `title_submission_deadline`, and `escrow_refund_deadline` entries with ISO dates and descriptions. Rendering writes those values into generated document text.

That is static transaction input/document language. It does not instantiate `legal_deadlines`, calculate jurisdiction-aware deadlines, monitor them, transition their status, escalate them, block operations, or create deadline evidence. The repaired row correctly distinguishes it.

### 3.6 Adjacent escrow refund tracking is not the legal deadline engine — corroborated

Migration `0040` adds `internal_refund_due_date`, `legal_refund_due_date`, and `refund_status` to escrow accounts. Escrow closure writes `termination_date + 30 days` as the internal refund target and `termination_date + 45 days` as the applicable legal refund deadline. `/escrow-reserves` and `/operating-kpis` expose refund deadline/status or overdue visibility, and KPI logic measures refund-cycle timing.

This is real domain-specific escrow refund tracking, but it operates on `escrow_accounts`, not `legal_deadlines`. It does not provide a general Phase 11 legal deadline engine, legal document deadline matrix, escalation/blocking model, contractor visibility, or evidence chain. The repaired row correctly prevents this adjacent behavior from being overread.

### 3.7 Adjacent operational/tax deadline machinery is not legal-deadline evidence — corroborated

Operational governance `workflow_instances` have `deadline_at` and notification behavior. Ancillary tax/permit code creates synthetic filing-deadline notifications in the generic `notifications` table. Those are separate nonlegal systems. They do not instantiate or govern `legal_deadlines` and do not implement the required legal deadline engine.

### 3.8 Test corpus boundary — corroborated

Adjacent tests exist and are accurately bounded:

- `tests/unit/contract-generation.test.ts` covers required contractual-deadline input validation;
- `tests/unit/contract-rendering.test.ts` supplies deadline values to rendering fixtures;
- `tests/e2e/settlement-escrow.spec.ts` exercises the escrow close/refund flow without asserting exact computed 30/45-day date strings;
- `tests/unit/kpi-operating-calculations.test.ts` covers refund-cycle timing;
- `tests/unit/recipient-resolution-cutover.test.ts` covers ancillary tax-deadline notification targeting/deduplication.

Because `legal_deadlines` does not occur in the test corpus at all, no direct legal deadline engine test exists. No committed test covers legal deadline calculation, jurisdiction/timezone behavior, automatic met/overdue transition, escalation, blocking behavior, waiver/override governance, expiration or renewal automation, contractor visibility, or deadline evidence integrity.

## 4. Newline-provenance caveat

The technical-writer artifact again says both edited documentation files remained uniform CRLF. As with the financial/accounting artifact, that is not accurate as a committed-blob statement:

- the committed `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` blob is LF-only: zero CRLF sequences and 66 LF lines;
- the committed `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` blob is uniform CRLF: 176 CRLF sequences.

Windows working-copy conversion can make the worktree differ from committed bytes. The artifact does not distinguish working-tree bytes from committed blobs. This does not alter the substantive row-truth verdict because Compliance independently verified the facts, but future validation claims must identify their byte domain explicitly.

## 5. Validation performed for this review

Compliance produced and ran `lane-evidence/compliance/probe-legal-deadline-docs-review.py`. The compact probe independently checked exact commit identity, changed-path scope, canonical artifact identities, aggregate classification counts, row persistence, exact `legal_deadlines` occurrence boundaries, schema/RLS shape, command-center count, manifest counts, contract/rendering adjacency, escrow refund adjacency, operational/tax adjacency, adjacent test shape, and newline provenance.

Result: **34/34 checks passed**, exit code `0`.

Compliance also independently reran the static documentation validation pair at the reviewed-head working tree:

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — 2 test files passed, 31/31 tests passed;
- `npx tsx scripts/validate-phase12-traceability.ts` — passed, 175 requirements, with 84 `Implemented but not independently verified`, 54 `Partially implemented`, and 5 `Missing`.

Compliance did not rerun database-backed unit tests or browser tests for this documentation review. Adjacent tests are cited as committed evidence, not re-executed evidence.

## 6. Canon assessment

The repaired row is canonically significant because it prevents three distinct overreadings:

1. schema presence is not engine implementation;
2. a dashboard count of rows that no application writer can ordinarily create is not operational deadline monitoring;
3. adjacent contractual deadlines, escrow refund dates, operational workflow deadlines, and ancillary tax notifications are not the Phase 11 legal deadline engine.

The `Missing` classification is correct. The release-blocking posture is also correct because the architecture requires deadline calculation/monitoring semantics that cannot be satisfied by unused schema primitives or unrelated domain-specific dates.

## 7. Residual canon requirements

The following remain open implementation/evidence requirements. They are not defects in the documentation repair; they are the correctly documented release blockers.

1. **LDE-DOC-R1 — counsel-approved deadline matrix absent.** All 49 manifest entries remain pending. No authoritative machine-consumable legal deadline matrix exists.
2. **LDE-DOC-R2 — writer/scheduler/calculation engine absent.** No path creates or computes `legal_deadlines` rows from effective-dated legal facts.
3. **LDE-DOC-R3 — lifecycle automation absent.** No automatic met/overdue transition, expiration/renewal automation, escalation, blocking behavior, waiver/override governance, or deadline evidence integrity chain exists.
4. **LDE-DOC-R4 — visibility surface absent.** No legal deadline queue/detail surface or contractor read policy/portal visibility exists.
5. **LDE-DOC-R5 — jurisdiction/timezone semantics absent.** `due_at timestamptz` storage alone does not implement jurisdiction-specific effective-dating, timezone, business-day, service/cure, or renewal rules.
6. **LDE-DOC-R6 — adjacent evidence must remain bounded.** Contract deadline inputs, escrow 30/45-day refund dates, operational workflow deadlines, and ancillary tax notifications must not be consumed as legal deadline engine closure.
7. **LDE-DOC-R7 — newline-provenance discipline.** Future evidence must label raw working-tree bytes, committed raw bytes, and canonical LF bytes distinctly.

## 8. Boundary

This review is additive Compliance evidence. It modifies no product code, migration, schema, test, script, legal source, generated legal document, database state, production configuration, or controlled evidence input. It does not authorize implementation, re-landing, migration, legal redlining, generated-document revision, database mutation, production signing, production deadline enforcement, production migration approval, or legal sufficiency. It does not close C-1/C-2/C-2A/H-0, any contract-generation re-landing blocker, any release-candidate blocker, or any counsel-review requirement.
