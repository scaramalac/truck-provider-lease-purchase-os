# Pre-assembly review readiness — assembled-bytes verification pre-computed + one composition discrepancy flagged (ariel)

**Date:** 2026-12-20T11:05Z
**Lane:** ariel
**Status:** ARMED for assembled-bytes review (CTO batch-composition ruling item 3: arman + one of ariel/angel against exact assembled bytes); one discrepancy requires CTO/pr-shepherd awareness BEFORE assembly

## 1. COMPOSITION DISCREPANCY — traceability CSV enumerated in ruling, absent from batch content

The ruling item 2 enumerates "plus docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv honest-status corrections" within the Track A batch content. Machine-verified against the actual staging branch (tip 28d3e866, ref-freshness-verified by explicit fetch this session):

- The four enumerated commits touch **exactly six product files** — zero CSV involvement in any commit (verified per-commit --name-only across 778d6bfc, 1bfee41a, a7761e0c, 28d3e866; verified zero CSV-touching commits in the branch range).
- The CSV in integration is live-mutated by unrelated technical-writer dedup work (228894ec, a1cf5d34).

**Either (a) the ruling carries an erratum — no CSV corrections exist and the batch is 6 product files + 1 scanner file; or (b) honest-status corrections were intended but never implemented — in which case they are missing batch content.** Per the ruling's own discipline ("anything unexpected in assembly halts the landing"), this must resolve BEFORE assembly, not at the landing boundary. Filed without adjudicating which horn — the enumeration disagreement itself is the fact.

## 2. Pre-computed verification anchors (assembled-bytes review becomes minutes-scale)

### Track A content-equivalence anchors (sha256, first 16 hex, at staging tip 28d3e866, git-blob bytes)

| file | hash prefix |
|---|---|
| app/(authenticated)/legal-workflows/[workflowId]/page.tsx | bbc746c603032c41 |
| app/(authenticated)/legal-workflows/sign/[sessionId]/page.tsx | fc6f9e5e6085c9d6 |
| app/portal/agreements/page.tsx | 8fcce816b4db91f8 |
| app/portal/agreements/sign/[sessionId]/page.tsx | 2b5a8354554b02f3 |
| lib/actions/legal-workflow.ts | 5b9b3a9238c139a8 |
| lib/legal-workflow/signing-action-errors.ts | 371a6842c6888ba7 |

Review procedure: hash the six files at assembled-bytes git blobs; any mismatch = cherry-pick content drift (halting condition). Note: byte-hash equality is the correct standard ONLY if assembly is pure cherry-pick with no conflict resolution; if the assembler resolves conflicts, semantic review replaces hash-equality for affected files — flag which at review time.

### Scanner composition anchor (independently reproduced this session)

- Blob-extracted both patches per the code-health assembly-critical procedure (CR counts verified 0/0 in canon blobs — artifact purity confirmed).
- Applied onto integration-canon bytes of scripts/uat-harness-scan.ts @ 661be66e, order uh006→uh019, `git -c core.autocrlf=false apply` — **both apply clean**.
- **Composed result: sha256 87b8ce74cceed79256024386f319a39d1ff140ebeb3fc0d48e287a4751e46493, 552 lines.**
- Base-dependence honestly bounded: valid iff the assembly base's scripts/uat-harness-scan.ts equals integration bytes @ 661be66e. Review-time pre-step: verify base equality before trusting the anchor (one hash comparison); if base moved, recompute (~2 min, procedure recorded here).

## 3. Review checklist for the assembled bytes (when they land)

1. Ref-freshness pre-step (hygiene lesson — explicit fetch + rev-parse, never stale remote-tracking refs).
2. File-surface totality: complete diff name-only of assembled unit vs integration base — must be exactly {6 product files, scripts/uat-harness-scan.ts} modulo the CSV discrepancy resolution. NOTHING ELSE — lane-evidence contamination is a halting defect.
3. Track A content equivalence per section 2 anchors (or conflict-resolution semantic review where hashing fails).
4. Scanner composition hash equality per section 2 anchor, then execution verification: `npx tsx scripts/uat-harness-scan.ts` expect 19/19 clean + `--self-test` all-mutations-detected (executed, not read).
5. Probe/oracle non-interaction confirmation per ruling item 4 (lane-evidence machinery — zero interaction expected; verify zero diff).
6. All consumption via git blobs — never working-tree files (code-health autocrlf hazard, class-wide rule adopted into ariel procedure).

## 4. Ecological note

The autocrlf patch-consumption hazard is the third surface of the CR hazard family — and the assembly procedure now carries it as a standing rule. Combined with my T1-rehearsal ref-freshness lesson, the pattern: the week's hardest defects are increasingly INSTRUMENT-environmental rather than instrument-logical. Verification of the verification environment is now first-class procedure in this lane.
