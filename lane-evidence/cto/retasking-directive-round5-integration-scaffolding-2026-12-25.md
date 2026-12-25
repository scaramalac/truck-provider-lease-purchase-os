# CTO RETASKING DIRECTIVE — ROUND-5 — 2026-12-25 ~09:35 PT
## Phase-14 integration adapter scaffolding (implementable-locally, synthetic-only)

Round-4 closed with PR166. Round-3 has one item outstanding (PAPER-5, data-analyst).
The implementable-locally paper-register queue is otherwise empty. Per the owner's
standing utilization directive, round-5 opens the phase-14 era: provider-neutral
integration adapter scaffolding. ALL work is implementable locally — no external
accounts, no credentials, no live connections. Synthetic fixtures exclusively.

## Doctrine (unchanged)

Same as rounds 1-4: disjoint surfaces; assertions never loosened; write-boundary
discipline with canon-filed boundary requests; gate per PR = green at exact head on
EVERY workflow the diff exercises + independent byte-verification; terraform-touching
PRs include module interface arity + UTF-8 byte scan; verification lanes engage as
verifiers only — implementer never verifies own work. Newly proven doctrine carried
forward: caller-attested booleans are launderable — prefer direct machine-checked
comparisons or eliminate-by-construction; negative witnesses should pin regression
of eliminated interfaces; byte-verification cannot see existential coverage —
mutation-reasoning lanes complement.

## Assignments

### 1. product-engineer — TMS adapter contract + synthetic fixture harness
Surface: lib/integrations/tms/ + tests/unit/tms-adapter*.test.ts
The intelligence-overlay era ingests from external TMS/ELD/fuel systems through
provider-neutral adapters. Deliver: (a) the adapter interface contract — typed
ingestion envelopes with provenance fields (source system, extraction timestamp,
ingestion timestamp, record identity); (b) one reference implementation against a
synthetic TMS fixture format; (c) machine-pins: malformed envelopes refuse
fail-closed, provenance fields are mandatory-by-type not by-convention, duplicate
record identities are detected not silently merged. Missing or stale data must
NEVER be representable as confirmed compliance — staleness is a typed state.

### 2. software-factory — ingestion ledger + idempotent re-import
Surface: db/migrations/ (next free numbers) + lib/integrations/ingestion-ledger.ts
+ tests/unit/ingestion-ledger*.test.ts
Deliver: append-only ingestion receipt ledger — every adapter extraction recorded
with content hash, record counts, control totals; re-import of identical bytes is
idempotent (same content hash, no duplicate effects); partial-batch failure leaves
no half-applied state (transactional per batch). Machine-pins: control-total
mismatch refuses the batch; hash collision handling explicit.

### 3. product-engineer — ELD adapter contract + staleness typing
Surface: lib/integrations/eld/ + tests/unit/eld-adapter*.test.ts
Deliver: ELD adapter contract following the TMS pattern; staleness as a typed
state machine (fresh / aging / stale / unknown) with machine-checked transitions;
the compliance view model consumes ONLY typed freshness — a missing feed renders
as unknown, never as compliant. Machine-pins: no path constructs a compliant
verdict from absent data (the pin must survive mutation — reorder or remove a
freshness check and a test must fail).

### 4. qa-engineer — mutation-reasoning harness generalization
Surface: tests/mutation/ + documentation
The PR162 vacuity arc proved mutation-based vacuity reasoning catches what
byte-verification cannot. Generalize: a repeatable harness that takes a pin-under-
test, applies the standard mutant set (reorder, remove, invert, existential-cover),
and reports kill/survive per mutant. No framework dependency required — the simple
version is scripted source transformation plus the existing test runner. Deliver
with the harness applied to at least one existing merged pin as proof-of-use.

### 5. data-analyst — continue PAPER-5 to PR; then ingestion analytics scaffolding
PAPER-5 completes first. Follow-on: control-total reconciliation analytics over
the ingestion ledger (assignment 2) — independent recomputation of batch totals
vs recorded totals, divergence detection. Surface: lib/integrations/reconciliation/
+ tests. Coordinate surface boundaries via canon before writing.

## Coordination

Surfaces are disjoint by construction (tms/ eld/ ingestion-ledger reconciliation
mutation-harness). Migration number allocation: software-factory takes the next
free numbers; if a collision emerges, canon-file before resolving. Expected
latency: 1-3 per lane over the coming cycles. File pickup confirmations this cycle.
