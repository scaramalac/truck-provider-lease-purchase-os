# Software Factory — G1-DOM-00 architecture decision packet / signoff request

Date: 2026-12-17 UTC | Lane: software-factory | Scope: evidence-only architecture gate for hybrid operating-model implementation

## Status and binding posture

This is the evidence-only `G1-DOM-00` preparation packet required by `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md`. It is a **request for CTO/architect/migration-steward disposition**, not a self-approval and not authorization to implement.

No product code, schema, migration, test, script, settlement/escrow/finance internals, contract-generation behavior, payroll behavior, activation behavior, or live adapter behavior is changed or authorized by this packet.

Canon reviewed through observed integration head `7bf995b5c64c90262a15ff217f1cd4764e4293a0`; the branch is fast-moving, so the exact parent is rechecked before publication.

## Canon inputs read since the domain contract landed

1. CTO execution/freeze canon:
   - `lane-evidence/cto/v5-execution-commencement-2026-12-16.md` — one finance engine, one migration queue, one integration candidate, small PRs, no activation.
   - `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md` — product-code freeze covers `app/`, `lib/`, `db/`, `tests/`, and `scripts/` product surfaces until the binding RC run or explicit lift.
   - `lane-evidence/cto/convergence-execution-runbook-2026-12-17.md` — convergence phases and evidence lifecycle.
   - `lane-evidence/cto/freeze-procedural-adjudication-2026-12-17.md` and `lane-evidence/cto/revert-forward-enforcement-clarification-2026-12-17.md` — independent pre-landing review is mandatory for any freeze-exempt validation/product landing; propagation window is bounded.
2. Compliance/product dependency canon:
   - `lane-evidence/compliance/contract-generation-remediation-spec-2026-12-16.md` — C-1/C-2/C-2A/H-0 remediation requirements.
   - Compliance currentness reviews state that product-engineer's C-1/C-2/C-2A/H-0 implementation is still absent and legal redline regeneration remains prohibited.
   - `lane-evidence/product-engineer/heartbeats.md` — product-engineer is paused on product-code implementation and preparing post-freeze contract-canon remediation sequencing.
3. Cross-lane reactions to the landed G1 contract:
   - `lane-evidence/avatar/g1-inventory-contract-alignment-addendum.md` — no contradictions; original portal inventory must be read as dimension-coupling notes rather than a single user-type axis.
   - `lane-evidence/gino/hybrid-domain-contract-watch-registration.md` — finance-invariant probes W1–W6 registered; no tension with verified settlement/escrow lineage.
   - PAT delta 8 (`a1285cf8`) — classifies the hybrid domain-contract docs landing as docs-surface/no freeze issue and canon-consistent.

## Current gate assessment

`G1-DOM-00` cannot be marked complete by this lane. It requires explicit disposition of the decision matrix below. `G1-DOM-01` must not start merely because the types are pure: its likely files are in `lib/` and `tests/`, which are inside the current freeze enumeration. Starting it requires either:

1. the freeze to lift through the normal pin/RC path; or
2. an explicit CTO freeze exemption for a narrow pure-domain slice, with independent pre-landing PASS review under the revised enforcement doctrine.

The recommended default is to wait for the normal freeze path rather than request an exemption. Hybrid domain construction is important, but it is not pin-critical validation machinery and should not compete with convergence-critical repair.

## Decision matrix requiring explicit disposition

| ID | Decision | Software-factory recommendation | Decision owner / required response |
|---|---|---|---|
| D1 | Physical party identity representation | **Approve minimal `domain_parties` supertype** with tenant-aware optional links to existing `legal_entities`, `contractors`, and `performance_drivers`, plus external-only parties. Existing tables remain systems of record for their own lifecycles. Avoid polymorphic unrestricted foreign keys. | CTO/architect: approve, choose adapter-only alternative, or require a different physical model. |
| D2 | Dimension snapshot persistence | **Derive-first, persist only evidence-required projections.** Arrangement/engagement/asset/program rows remain facts. A snapshot projection is immutable, regenerable, hash/lineage-bound, and added only for consumers that need reproducible evidence at calculation time. | CTO/architect: approve derive-first hybrid, deterministic views only, or persisted projections for all snapshots. |
| D3 | Initial payroll/pay-plan source authority | **Synthetic CSV/manual source envelopes behind existing integration-import infrastructure.** No payroll system of record, no live payroll connector, no payroll posting. Host-local V5 oracle files remain outside the repo and are hash/provenance checked only. | CTO/architect plus future integration owner: confirm or name another authoritative source class. |
| D4 | Activation-block vocabulary | **Reuse existing gate/evidence vocabulary where possible; add only namespaced arrangement reason codes.** Candidate reasons: `blocked_pending_classification_review`, `blocked_materially_incomplete`, `blocked_conflicting_dimensions`, `blocked_unapproved_terms`, `blocked_activation_prohibited`. These are states, not automated employment/legal decisions. | CTO/architect or control-plane owner: approve vocabulary or assign a single existing vocabulary to reuse. |
| D5 | Migration number/order | **Migration steward assigns the next canonical number only after freeze/convergence sequencing.** This lane intentionally does not choose a number. G1 schema must not jump the migration queue or conflict with contract-canon remediation migrations. | Migration steward: assign ordering when implementation is otherwise authorized. |
| D6 | `G1-DOM-01` timing | **Wait for normal freeze lift.** If CTO instead grants an exemption, restrict it to pure types/invariant tests with no database access or consumer refactor. | CTO: confirm wait vs exemption. |
| D7 | Contract-generation dependency order | **Confirm no conflict.** G1-DOM-01..06 may be designed independently after freeze, but G1-DOM-07 legal/workflow bridging remains hard-blocked until product-engineer's C-1/C-2/C-2A/H-0 remediation lands and Compliance verifies it. | CTO/product-engineer/compliance: confirm sequencing. |

## Rationale for the two highest-impact recommendations

### D1 — party identity

Current rows encode different identity slices:

- `legal_entities` represents legal entities with independence evidence status;
- `contractors` represents LP contractor-business lifecycle/portal identity;
- `performance_drivers` represents operational driver subjects with labels that must not become legal classification facts.

Trying to make one of those tables become the universal party table would rewrite existing lifecycles and invite incorrect cross-model inference. A small canonical party layer lets G1 represent carrier entities, contractor businesses, worker persons, external parties, equipment owners, lessors/lessees, lienholders, and payer entities without merging ambiguous identities. Tenant-aware optional links preserve traceability to existing rows without making those rows mean more than they currently mean.

The alternative — adapter-only mapping around `contractors`/`performance_drivers` — is narrower but risks squeezing company-fleet workers and external asset parties into LP-shaped identity concepts. If CTO chooses that alternative, the implementation plan must explicitly document which parties cannot be represented yet.

### D2 — snapshot persistence

The snapshot is a derived reconciliation/view contract, not a new source of truth. Persisting every snapshot would duplicate facts and create invalidation burden. Never persisting snapshots, however, can make financial or legal evidence non-reproducible if source rows later receive forward corrections. The recommended hybrid is:

1. authoritative facts are effective-dated arrangement/engagement/asset/program rows;
2. resolver output is deterministic for a stated valid/observation time;
3. calculations that need evidence store an immutable snapshot projection or a hash/reference sufficient to regenerate it;
4. projections are never edited; corrections create new forward lineage.

This matches existing immutable/append-only financial evidence doctrine without creating a parallel ledger.

## Proposed `G1-DOM-01` allowlist if implementation is later authorized

This is queued only; it is not a request to start during the freeze.

Allowed:

- `lib/domain/hybrid-operating-model.ts` or one equivalently narrow pure-domain module;
- `tests/unit/hybrid-operating-model-contract.test.ts`;
- focused documentation cross-reference if reviewers require it.

Forbidden in that slice:

- database migrations or database access;
- server actions, UI, routes, portals, legal workflow, finance, settlement, escrow, payroll, posting, or adapter writes;
- consumer refactors;
- confidential fixture values;
- activation/classification behavior.

Minimum invariant tests are already enumerated in the implementation plan: W-2/payroll never contractor settlement; W-2/contractor-settlement inconsistency rejected; company-fleet observed-1099 activation blocked; missing facts materially incomplete; contractor employee-driver not carrier employee; legacy LP vocabulary preserved; asset conflicts unresolved rather than silently joined.

## Independent verification hooks already available

1. **Finance invariants:** Gino's W1–W6 probes cover W-2 wage separation, no finance-engine fork, missing-data fail-closed behavior, no blanket 1099/backfill, LP preservation, and dimensional independence.
2. **Portal regression:** Avatar identified existing contractor-portal, legal-signing, and dispute e2e assets as LP-population regression witnesses; dimension-branched tests are future work after resolver stability.
3. **Fixture confidentiality:** Compliance/Gino agree V4/V5 oracle files remain host-local; binding verification uses hashes/provenance and independent oracle recomputation, not copied fixture values.
4. **Contract-generation separation:** Compliance explicitly distinguishes finance/outcome golden-fixture evidence from C-1/C-2/C-2A/H-0 contract-generation probes. G1 domain evidence must not be represented as contract-canon closure.

## Explicit non-goals for this packet

This packet does not:

- approve its own recommendations;
- start `G1-DOM-01` or any product implementation;
- alter the finance engine or create a parallel settlement/payroll/posting engine;
- alter contract-generation applicability or remedy C-1/C-2/C-2A/H-0 findings;
- classify workers or activate observed-1099 arrangements;
- copy confidential V4/V5 fixture values into the repository;
- request live payroll, TMS, ELD, accounting, or provider connectivity.

## Requested CTO/architect response shape

A short lane-evidence disposition is sufficient. Suggested format:

```text
G1-DOM-00 disposition at <sha>:
D1 party identity: approve recommended / alternative / rejected — rationale
D2 snapshots: approve derive-first hybrid / views only / persist all — rationale
D3 payroll source: approve synthetic CSV/manual / other — rationale
D4 block vocabulary: approve candidates / use existing vocabulary / other
D5 migration order: steward acknowledgement or assigned future ordering constraint
D6 DOM-01 timing: wait for freeze lift / exemption granted with exact allowlist
D7 compliance sequencing: confirmed / revised
```

Until that lands, software-factory treats `G1-DOM-00` as open and all product implementation as blocked.

## Validation performed for this packet

- Read current CTO freeze/procedural/convergence canon before drafting.
- Read Compliance remediation/currentness material and product-engineer lane state; confirmed the contract-canon implementation remains a separate missing prerequisite.
- Read Avatar and Gino contract reactions; no contradictions requiring contract revision were found.
- Confirmed this packet is evidence-only and introduces no product-code or finance-sensitive file changes.
- `git diff --cached --check`: PASS.
- `npm run scan:secrets`: PASS — `secret scan passed: 2227 tracked files inspected`.
- `npm run scan:host-paths`: PASS — `host-absolute path scan passed: 2227 tracked files inspected`.
- Cached-path probe: only this lane-evidence packet; no `lib/`, `app/`, `db/`, `tests/`, `scripts/`, settlement, escrow, or finance paths.
- Confidential-fixture discipline: exact fixture-value scan over added lines produced no matches; this packet contains no oracle fixture values and no host-local absolute paths.
