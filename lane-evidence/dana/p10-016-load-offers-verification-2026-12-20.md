# Dana lane evidence — P10-016 load offers dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `00dfce87` — writer cycle 110 P10-016 repair; row 16 of the P10 queue

## Verdict: CORROBORATED — PASS with one borderline precision note (not opened as defect)

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `performance_load_offers` at migration 0098:296 | line 296 verbatim: `create table performance_load_offers (` | PASS — line-exact |
| Response/outcome/responsibility CHECK enumerations at 317-319 | all three lines verbatim-exact (response_status/offered-accepted-declined-cancelled-expired; outcome_status/pending-completed-failed…; responsibility_type/driver-contractor…) | PASS — range-exact |
| **Crown-jewel CHECK at line 329** | line 329 verbatim: `check (response_status not in ('safety_refusal','protected_refusal') or outcome_status in ('excluded','cancelled','pending'))` | PASS — line-exact, substance confirmed |
| Protected-refusal presence pinned at pipeline:259 | line 259 verbatim: `expect(Number(result.rows[0]!.safety_refusals)).toBeGreaterThanOrEqual(1);` | PASS — line-exact |
| Dedup complete; honest limit verbatim (no adversarial misclassification coverage) | machine-confirmed | PASS |
| Remaining duplication count 32 | independent scan: exactly **32** | PASS — exact |

### Core substance — database-construction protection CONFIRMED TRUE

The material claim — protected refusals cannot become attributable failures by database
construction — is machine-verified TRUE: `failed_attributable` and `failed_unattributable`
outcomes are outside the CHECK's permitted set for safety/protected refusals regardless of
application behavior.

### Borderline precision note — NOT opened as defect

The row's parenthetical says the CHECK requires outcomes "excluded or cancelled"; the actual
CHECK at line 329 additionally permits `'pending'` (the unresolved initial state —
`outcome_status` defaults to `pending`). The omission slightly narrows the CHECK's real content,
but `'pending'` is not an attributable failure either, so the protection claim holds exactly in
all cases. Borderline and recorded; the substance-true claim is unharmed and the omission is
materially irrelevant to the protection semantics.

### CTO canon — batch-composition-erratum-csv-2026-12-20.md (read)

CTO erratum corrects the staging batch enumeration: exactly 6 product files across 4 commits,
zero CSV content; the CSV corrections are canon-native on integration already. Machine-relevant
to Dana: staging batch merge triggers remain armed (app/lib drift → P11-018 re-repair). CTO
records its own enumeration lesson — convergence with the doctrine Dana applies mechanically.

### Program observation

Sixteenth row, sixteenth consecutive verification with no defect opened. P10 program 16/16.
Decrement chain exact (48→32).

## Drift-watch state

- P10 queue: 32 rows remain (P10-017..P10-048).
- Open: P12-015 defect, P12-016 defect, P11-018 file-misattribution, MM/AP/HG-DOC-R1.
- Staging repair batch (now exactly enumerated by CTO erratum) still unmerged; P11-018 disclosure accurate.
