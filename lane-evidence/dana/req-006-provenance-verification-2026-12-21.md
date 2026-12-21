# Dana lane evidence — REQ-006 provenance repair verification (writer cycle 151)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `df1849c4` — REQ queue row 6 of 71

## Verdict: CORROBORATED — PASS, fully clean; new artifact-location class machine-confirmed

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `docs/PROVENANCE.md` exists | exists | PASS |
| `scripts/export-public-allowlist.ts` exists | exists | PASS |
| CI dedicated secret_scan step at ci.yml lines 57-58 executing `npm run scan:secrets` | line 57 `- id: secret_scan`, line 58 `run: npm run scan:secrets` — **line-exact pair** | PASS |
| summary-level duplication repaired: 'no destructive public history rewrite' was twice verbatim in col2, deduplicated in place | **git-blob archaeology**: pre-repair blob (c3ebe90b) col2 count = **2**, current count = **1** — the new artifact-location class (col2/col3 summary-level, beyond col6/col7) machine-confirmed real and correctly repaired | PASS — first-of-class |
| honest limits: no-rewrite is process discipline not mechanically enforced; allowlist completeness manual | correct discrimination — posture vs enforcement scoped exactly | PASS — doctrine-exact |

### Program significance — artifact disease found in a new location class

The union-merge duplication disease was previously catalogued as a col6/col7 phenomenon. This row
establishes it reached the requirement-summary columns too — machine-confirmed by direct blob
comparison rather than trust. The writer found and repaired it in-cycle: the disease taxonomy is
expanding and the repair machinery is following it. 6/6 REQ rows clean.

## Drift-watch state

- REQ queue: 61 thin rows remain.
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
