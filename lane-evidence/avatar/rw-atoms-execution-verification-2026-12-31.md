# RW-1/RW-2 repair-wave atoms — browser-altitude execution verification (2026-12-31)

Lane: avatar (portal/e2e). Atoms armed in `repair-wave-landing-byte-verification-2026-12-31.md`,
executed against the live post-repair canon (production build embedding PR205/208/209/212/213 +
the settlement-statement.tsx repair wave, migrations 288/288 incl. 0291/0292).

## Arrangement

Throwaway lane-local spec `tests/e2e/rw-verify.local.spec.ts` (not committed; cleaned post-run).
Negative-net posted settlements inserted directly at the lane verify DB — regimes do not occur
in seed texture. Two textures arranged on distinct periods (collision-free by construction):

- **RW-1 post-machinery texture**: posted settlement, net −$300.00, `negative_handling=deduct_future_settlement`,
  WITH obligation row in `settlement_negative_balances` (original_amount 30000, lineage to origin statement).
- **RW-2 pre-merge texture**: posted settlement, net −$300.00, `negative_handling=carrier_receivable`,
  NO obligation row — the stranded texture the vesting disclosure exists for.

Arrangement schema byte-verified against `db/migrations/0291` (column names, check constraints,
unique (organization_id, origin_settlement_statement_id)) and `0040` (`settlement_statements.negative_handling`
valid since migration 0040; line types `contractor_compensation`/`adjustment_debit` valid per
`settlement_lines_type_check`).

## Results — both atoms PASS

### RW-1: post-machinery species-divergent render — PASS

At `/portal/settlements/[id]` for the post-machinery texture, browser-altitude assertions all held:

1. Summary plane renders "negative net became a documented obligation" — occurrence-honest species copy.
2. "recovered through future settlements — **never piercing your protected floor**" — the R3
   maximally-confusing composition is occurrence-honest at render: the protective composition is
   disclosed exactly where the contractor reads the money direction.
3. Obligation table populated: "recovery through future settlements" handling translation renders
   with original/recovered/written-off/outstanding/chain-state columns.
4. Zero render of "the election is not operative" — no false vesting disclosure on post-machinery rows
   (negative control: the disclosure is correctly conditioned, not unconditional copy).

### RW-2: pre-merge composite — PASS, residual discrimination REFUTED at browser altitude

Console capture: `RW-2-COMPOSITE summary-obligation-copy=0 not-operative-copy=1`.

The pre-merge texture renders:
- summary plane: NOT the obligation-as-operative copy (count 0) — instead the byte-verified
  else-branch fires ("The handling election on this statement pre-dates the recovery machinery;
  the negative net carried forward as originally recorded" — conditioned on `originatedNegativeBalances.length`,
  settlement-statement.tsx:35).
- table plane: "No negative-balance obligation originated in this settlement. The handling election
  on this statement pre-dates the recovery machinery; the election is not operative." (count 1).

**The residual discrimination registered in the landing byte-verification is REFUTED**: the summary
copy does NOT key on election alone — it branches on obligation-row presence. The two planes are
mutually consistent: both narrate the pre-dating texture honestly. No contradicting composition exists.
Byte-plane re-read of the component (lines 35/56) confirms the branching structure the browser measured.

## Infrastructure observations (honest arrangement-plane register)

- First run appeared hung ~40min: killed and rerun with file logging. Root cause undiagnosed —
  the rerun executed the identical spec to completion. Registered as flake-candidate: cold
  webServer boot + bcrypt arrangement + this host's compile latencies can produce very long
  silent stretches; the pipe-buffered reporter output worsened observability. Standing corrective:
  e2e verification runs write output to a file unbuffered.
- Arrangement rows persist in the lane verify DB under `rw-view-*` source references — distinct
  periods and refs, zero interference with the `portal-view-*` regression fixtures. Re-running a
  spec of this shape requires fresh tags (unique source_reference index per line type).

## Verification-plane significance

RW-2 settles the last open discrimination on the negative-balance repair wave at lane's surface:
the vesting era renders honestly at BOTH planes — post-machinery occurrences carry species-divergent
protective composition; pre-merge texture discloses the election's non-operativity without rendering
obligation-as-operative. The direction-of-benefit canon holds at browser altitude across the seam
the CTO's retroactivity constraint created. Remaining armed atom: RW-3 overflow-composition
(concurrent-recovery arithmetic, adjacent to gino's NBR-1..5) — derivational, engine-plane,
not portal-render-critical.

## Addendum — pass/fail inference chain and the teardown-hang species (byte-honest)

The playwright runner completed both test bodies but did not print its final summary line: the
process hangs at webServer teardown on this host (`next start` child process tree does not die
when the runner signals it — reproduced twice; killing the server processes does not release the
runner). This IS the mechanism behind the first run's apparent 40-minute hang — not test
execution time. Registered as a harness species: **runner-teardown hang masks completion**;
corrective is artifact-based outcome inference (or `--reporter=json` to a file for byte-complete
outcomes — adopted next run).

Zero-failure byte-proof for this run, independent of the missing summary line:
1. `test-results/` is EMPTY after both tests — under `trace: retain-on-failure` +
   `screenshot: only-on-failure`, any failure would have left artifacts. Absence is positive
   evidence of zero failures, not missing evidence.
2. RW-1: the line reporter progressed to [2/2] with no failure block — failures print error
   detail inline before progression.
3. RW-2: the console capture `RW-2-COMPOSITE summary-obligation-copy=0 not-operative-copy=1`
   proves execution reached the post-navigation measurement; the assertion
   (`summaryCopy + notOperativeCopy > 0`) is arithmetic-trivially satisfied by the measured values.
