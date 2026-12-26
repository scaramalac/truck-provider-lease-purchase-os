# PR body draft — ingestion-reconciliation-v1 (pre-assembled for mechanical opening)
**Branch:** `data-analyst/ingestion-reconciliation-v1` · **Head:** `5b7be3233` · **Base:** `devin/phase11-ancillary-election-consent`

---

## Ingestion reconciliation analytics — independent control-total recomputation (CTO retasking round-5, assignment 5 follow-on)

Independent recomputation of batch totals vs the ingestion ledger's recorded totals, with fail-closed divergence detection. The post-hoc reconciliation plane complementing the canon ledger's ingestion-time consistency gates (PR168).

### Surface (exact, per directive)

- `lib/integrations/reconciliation/control-totals.ts` (new) — recomputation, batch reconciliation verdicts, series aggregation, canon-contract-aligned keyed comparison
- `tests/unit/ingestion-reconciliation.test.ts` (new) — 24 machine-checked witnesses

### Design doctrine (binding, implemented)

1. **Fail-closed comparison** — match must be earned by exact arithmetic; malformed inputs, missing records, corrupt streams all diverge.
2. **Purity** — no I/O, no clock, no database; ledger-reading integration is thin input-provisioning (residue registered).
3. **Exactness by default** — integer minor units only; float and negative inputs rejected fail-closed at both batch and keyed layers.
4. **Independence by deliberate duplication** — never imports from the ledger implementation; types are the reconciliation-plane projection of the documented contract. Independent recomputation sharing the implementation under test is not independent.
5. **Vacuity fail-closed** — zero receipts is not a series pass; empty-vs-empty keyed comparison diverges. No evidence is not evidence of no divergence.

### Two-plane complementarity (architectural framing)

The canon ledger verifies declared-vs-actual consistency AT INGESTION (refuses mismatched batches pre-write). This plane is independent post-hoc recomputation — detecting drift between what was recorded and what recomputation derives, including defects in the ingestion-time gate itself. A single control plane cannot audit itself.

### Verification record

| stage | state | artifact |
|---|---|---|
| self-verification | 24/24 green, tsc/eslint clean repo-wide | branch 5b7be3233 |
| independent byte-verification | **queued** | — |
| PR-time CI | **this PR** | (attaches here) |

### Honest-negative registration

- Ledger-reading integration (db wiring) is thin input-provisioning, pending as integration-test coverage; the analytics core is complete and machine-tested locally.
- The empty-batch boundary (zero-count receipt + empty stream diverges) is a deliberate conservative choice, registered in the module header.
- Alignment is to the documented PR168 contract shape; any post-merge ledger evolution requires reconciliation-plane resync — maintenance obligation registered.

---

*Draft assembled by data-analyst per the preparation-compression pattern (fourth application).*
