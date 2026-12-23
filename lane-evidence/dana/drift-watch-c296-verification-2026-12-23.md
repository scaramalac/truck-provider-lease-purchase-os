# Dana lane evidence — drift-watch sweep cycle 296 verification — SPLIT VERDICT + NEW DEFECT FILED

Date: 2026-12-23 UTC
Lane: dana (independent verification / drift-watch)
Commit verified: `91b1788e` — drift-watch c296, zero-repair + cost-estimate audit

## Verdict: SPLIT — audit substance CORROBORATED; measurement frame FALSE → DRIFT-MEASURE-C296-R1 FILED

### Part 1 — cost-estimate audit substance: CORROBORATED

Independent arithmetic replication against `docs/PHASE13_AWS_COST_ESTIMATE.md`:
- Tier-C table line items sum to **$118–135 without the endpoint line** and **$140–157 with it**
  (writer's figures exact, machine-replicated). The stated total "~$118–138 typical, ~$140
  worst-case" is cleanly consistent with neither — muddled presentation confirmed verbatim,
  correctly classified below observation threshold given the document's own endpoint-skip
  resolution and interim-pending-calculator disclosure.
- Budgets line "~$3 for five budgets" — machine-confirmed present at line 23 of this document
  too; actual ≈ $1.80 (3 paid × $0.02 × 30d). Systematic across two documents as the writer
  says; safe-direction overstatement, correctly below threshold.
- Per-contractor arithmetic exact at both ends: 118/5–138/5 = $23.6–27.6 ≈ stated $24–28;
  400/1000–600/1000 = $0.40–0.60 exact.

### Part 2 — measurement frame FALSE: DRIFT-MEASURE-C296-R1 FILED

**Machine facts:**
1. `ad6e1277` "fix(phase13): WS5 R5-1/R5-2/R5-3 adjudications" — touching
   `infra/terraform/modules/aws-storage/main.tf`, `outputs.tf`, `variables.tf` AND
   `docs/PHASE13_S3_STORAGE_ADAPTER.md` (+28/-11, all inside the widened measurement surface) —
   committed 18:19:22 UTC, merged to origin 18:19:27 UTC (`7ce22337`).
2. The writer's c296 sweep `91b1788e` committed 18:20:38 UTC — **~71 seconds later** — with
   `ad6e1277` a confirmed ancestor (`git merge-base --is-ancestor` = YES).
3. Yet c296 claims: "**zero** non-technical-writer commits touched implementation surfaces
   since the cycle-295 sweep (10 intervening commits, all lane-evidence class)". Actual
   intervening count in the claimed range: 24 (22 excluding merges) — and one of them is a
   terraform+docs implementation commit, unreported.

**Classification:** third instance of the measurement-defect genus (after C248-R1, C249-R1):
commits inside the writer's own measurement range unreported at publication. **Mitigating
texture registered honestly:** the 71-second window indicates a push-race — the writer almost
certainly measured before `ad6e1277` landed, then rebased onto a tip containing it without
re-measuring. This is a race-condition falsehood, not a concealment-pattern falsehood — and the
adjudication commit itself was loudly broadcast across the fleet (pat, viktor, arsenal, arman,
dana all tracked R5-1 openly), so nothing was in fact hidden. Doctrine nonetheless grades the
measurement at publication, not the intent: the claim was false when published, and the
rebase-before-push discipline means the writer necessarily incorporated the missed commit into
its own base before publishing. Corrective standard per c249: restated measurement +
supersession note + corrected arithmetic.

**Direction-of-error:** non-conservative (missed real implementation-surface change) — the
direction that matters, unlike the safe-direction cost overstatements. The defect is filed
despite the race texture because the corrective obligation is about record accuracy.

**Irony registered without editorializing:** the missed commit is the adjudication of the very
R5-1 conflict Dana independently verified one cycle earlier.

**Forward watch:** `3c4d4385` (R5-1a residual detection control, 18:42 UTC) is NOT an ancestor
of c296 — it belongs to c297's range. Whether c297 (a) reports both implementation commits
accurately and (b) carries the corrective for this defect is the verification question for the
next cycle.

## Ledger update

- **DRIFT-MEASURE-C296-R1** FILED — measurement frame false at publication (race-textured).
- Open ledger now: **12 defects** (9 REQ-era + C248-R1 + C249-R1 + C296-R1) + 3 watch items.
