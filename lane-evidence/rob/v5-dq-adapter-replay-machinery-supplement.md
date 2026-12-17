# V5-05 Supplement — Adapter-Side Replay Machinery Audit

Rob / data quality & identity. Supplement to `v5-dq-identity-contract-design.md` (dd6ca9d).
Scope: `lib/integrations/{idempotency,retry,retry-executor,contract-runner,mock-providers,contracts}.ts`
@ tip `66d78c1`. Design-phase audit only — no implementation.

## Sound mechanisms confirmed

1. **Idempotency envelope semantics** (`idempotency.ts`): keys min 12 chars; stored
   `requestHash` rejects same-key/different-request reuse with a loud conflict error —
   exactly the B.3 ambiguity posture. `retryable_failure` results are deliberately
   NOT persisted, so a transient failure can always be re-executed under the same key.
2. **Retry layering is correct** (`contract-runner.ts:44-50`): retry executor runs
   INSIDE `executeIdempotentIntegrationOperation`'s `runExclusive` — all attempts of
   one logical operation share the idempotency scope/key and the mutual-exclusion
   window. Attempts cannot interleave with a competing same-key caller.
3. **Retry policy sane** (`retry.ts`): exponential backoff (250ms, x2, cap 2s),
   `maxAttempts=3`, honors provider `retryAfterMs`, retries `retryable_failure` only.
4. **Control totals are typed + contractual** (`contracts.ts:30-33,45`):
   `IntegrationControlTotals{recordCount,payloadSha256}`; `expectedControlTotals`
   documented as mandatory before financial reconciliation may rely on a pull —
   directly implements B.4 tier-2 completeness.
5. **Mock reconcile is bidirectional** (`mock-providers.ts:184-209`): diffs both
   directions (local-without-provider, provider-without-local) plus field-level
   status/hash mismatches — a sound synthetic model of B.6 discrepancy classes.
6. **Cursor discipline**: strict `cursor:N` format, invalid cursor => typed
   `invalid_cursor` permanent failure, never silent restart.

## New findings (continue G-DQ numbering)

### G-DQ-11 — `IntegrationRecordEnvelope` missing receivedAt/lineage/dedupKey
`contracts.ts:21-28` carries `occurredAt`, `payloadHash`, `revisionIdentifier` but
no `receivedAt`, no source lineage (provider batch / sequence), no `dedupKey`.
B.2 requires all four. Real adapters built to this type will structurally drop
replay/lineage evidence before it reaches the importer. Contract action: extend
the envelope (additive fields) and require adapters to populate them; mocks should
emit them too so contract tests exercise the full shape.

### G-DQ-12 — no production idempotency store binding
Only `InMemoryIntegrationIdempotencyStore` exists (`developmentOnly = true`). The
`runExclusive` doc comment correctly demands cross-instance mutual exclusion for
real stores, but nothing enforces it — an adapter wired to a naive non-atomic
get-then-set store would satisfy the type. Contract action: B.3 L2 requires a
DB-backed store (unique constraint on `(scope,key)` + `FOR UPDATE`/atomic UPSERT);
conformance = the store interface MUST declare atomicity, and the contract runner
should probe it (concurrent same-key double-execution test).

### G-DQ-13 — per-run store scope defeats cross-run replay detection
`contract-runner.ts:37` creates a fresh in-memory store per run; request keys are
`phase14-contract-<provider>-<op>-<suffix>` constants — fine for synthetic checks,
but establishes a pattern where dedup state evaporates between runs. Datatruck's
only cross-run dedup is the batch file-hash (B.3 L1). Contract action: durable
dedup must key on the *envelope* `dedupKey` (provider + entity + external id +
revision), not the request idempotencyKey; request keys cover in-flight retries,
envelope keys cover semantic replays across runs/batches.

### G-DQ-14 — synthetic `occurredAt` default masks missing-timestamp handling
`mock-providers.ts:298` defaults absent `occurredAt` to a fixed
`2026-01-01T00:00:00.000Z` — synthetic-safe but means contract tests never
exercise the missing/stale-timestamp path (B.5). Contract action: mock should
support an explicit "missing occurredAt" fixture mode so the importer's
stale/missing handling is exercised, not bypassed.

## Contract deltas (amendments to B-sections, no restructure)

- **B.2** — add: `IntegrationRecordEnvelope` is the adapter->importer boundary;
  required fields now include `receivedAt`, `lineage{provider,batchRef,seq}`,
  `dedupKey`. Additive migration of the type.
- **B.3** — add: real `IntegrationIdempotencyStore` MUST be DB-backed and
  cross-instance atomic (G-DQ-12); retry executes inside the idempotency window
  with a shared key (confirmed pattern, now normative).
- **B.4** — confirmed: `expectedControlTotals` gate is the tier-2 completeness
  mechanism; adapters for financial surfaces must populate it.
- **B.10 test matrix** — add rows: same-key-different-request conflict rejects;
  retryable failure under key K then success under K returns final result once;
  concurrent same-key double-execution serializes (runExclusive probe);
  envelope missing receivedAt/lineage => typed rejection, not silent default.

## Coordination surface for pablo's adapter designs (watch items)

- Adapters must emit the extended envelope (G-DQ-11) — if pablo's design targets
  the current 6-field type, flag before implementation.
- `environment` is caller-declared for mocks only; real adapters derive from
  server config (`contracts.ts:39`) — verify pablo pins this.
- Reconcile must report provider-without-local orphans (mock already does);
  require the same in real-adapter reconcile contracts.

Status: supplement complete; pablo adapter designs still not landed in
lane-evidence at `66d78c1` — continuing coordinate-read watch.
