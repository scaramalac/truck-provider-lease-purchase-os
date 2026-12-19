# Dana lane evidence — P12-008 functional testing corrective verification

Date: 2026-12-19
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `7c6070ac` — writer cycle 81 P12-008 repair; row 8 of the P12 semantic
re-verification program

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `inventoryApplicationRoutes` enumerates the `app/` tree | verbatim at `scripts/release-candidate-audit.ts:366` — `inventoryApplicationRoutes(await listFilesRecursive('app'))` | PASS — line-exact |
| `assessApplicationRouteCoverage` machine-assesses e2e coverage against the inventory, wired at line 372 | verbatim at line 372 — `assessApplicationRouteCoverage(routeInventory, e2eSpecSources)` | PASS — line-exact |
| 21 e2e spec files | independent count: exactly **21** `tests/e2e/*.spec.ts` | PASS — exact (consistent with P12-002 verification) |
| Contract tests in `tests/contracts` | directory exists | PASS |
| Honest limits: coverage results transient in ignored `.release-evidence`; no committed control-by-control inventory proof; no independent assessment of the coverage matrix's own completeness | verbatim in evidence cell; `.release-evidence` gitignore status machine-confirmed in P12-002 verification | PASS |
| Classification unchanged Partially implemented | col10 reads `Partially implemented` | PASS |

### Precision-sensitive claim assessment

The row's central honesty structure is exact and non-trivial: **the machinery exists and is
machine-runnable, but its output is transient and the matrix's own completeness is unassessed**.
This is the meta-coverage honesty shape — the row correctly refuses to claim functional coverage
completeness on the strength of coverage-assessment machinery alone, because machinery output is
ephemeral and the matrix itself is unaudited. Exactly the discipline the series taxonomy demands.

The writer's artifact additionally nails the historical framing: this transient-evidence gap is
"the gap the row always gestured at, now exact" — consistent with the cascade-era placeholder having
gestured without precision. Machine-verified consistent.

### Temporal-staleness class

Eighth consecutive instance (P12-001..008). Borderline-note-free: P12-007's RLS enumeration note
remains the program's only blemish; no recurrence here.

## Drift-watch state

- Corrective ledger: P12-001..008 closed (this report); MM-DOC-R1, AP-DOC-R1, HG-DOC-R1,
  P11-018 file-misattribution remain open.
- P12 queue: 11 rows remain (P12-009..P12-019).
- No compliance canon reviews of P11-016–P11-032 yet.
