# supplement — run-2 packaging precondition FULL gap enumeration (MC-30 non-binding depth method) — 2026-12-19

Supplements run2-packaging-precondition-escalation-2026-12-19. Method: static requirement enumeration of overlay-pinned member/assembly machinery bytes + live probe of witness kinds against a journal COPY in /tmp (zero mutation of binding evidence; all diagnostics non-certifying by construction). Purpose: single consolidated adjudication rather than serial discovery — packaging has never run at any pin, so every precondition is first-exercised now.

## Complete gap inventory (4 items, machine-verified against frozen bytes)

1. **checkoutCleanAtStart machine witness** (produce-freeze-members.mjs:215-225) — requires type=machine, observed.headSha 40-hex pin-bound. BOOTSTRAP PARADOX at consumption boundary per the escalation. Live-probed on journal copy: witness run post-supplementation records `value=false, dirtyFileCount=13` — honest measurement, structurally unsatisfiable under branch (c). The pin-purity measurement run-2 DID execute pre-supplementation (preSupplementationPinPurity.measuredPorcelainDirtyLines=0, measuredAt during execution, hash-chained) is the certified-unit-aware equivalent but is a FACT, not the required WITNESS shape.
2. **harness-scan witness + artifact** (freeze-journal.mjs:327-361; assemble:193/206) — never enumerated in any procedure version. Witness runs canon scripts/uat-harness-scan.ts, writes uat-harness-scan-evidence/1 artifact, journal-witnessed. Assembly hard-requires the artifact as --scan-evidence. Semantic note: scan target is the CERTIFIED UNIT — post-supplementation timing is correct-by-design, arguably mandatory; content measurement is timing-insensitive for run-2 since the unit is byte-unchanged since execution (hash-proven).
3. **emitter-used witnesses** (produce-freeze-members.mjs:296-307 — `emitterEntries.length` nonzero required, per-entry machine type + emitter/emitterSha256 + drift re-verification) — never enumerated in any procedure version. run-2 emission executed emit-freeze-script-evidence.mjs (orchestrator) + emit-script-evidence.mjs (per-driver transformer) — both overlay-adjacent harness files, hash-stable. Same content-measurement class as gap 2: post-hoc witnessing measures identical bytes; drift check re-verifies at member production regardless.
4. **Ordering constraint discovered**: member production validates disposal lifecycle from journal.disposal IF present — absence defaults cleanly, so member production CAN precede quarantine. No gap, documented for the adjudicated procedure ordering.

## Non-gaps verified (machinery requirements already satisfied by run-2's journal)

- journal schema freeze-execution-journal/2 ✓; pin/db/runUuid binding ✓ (canonical db name composition verified); hash chain intact ✓; no prototype-pollution keys ✓; provisioning timestamp ordering FM-V4 ✓; dbAbsentAtInit/dbPresentAfterProvisioning/serverAppEnv/autocrlfInputVerified machine witnesses ✓ all present; harnessContract pinned ✓; driver completion entries 9/9 machine-witnessed with driver/driverSha256/role ✓ (wrapper distinctness working); canon inputs eg-meta/eg-sections/synthetic-evidence.pdf present in harness dir ✓; UAT contract document present ✓; migration/seed transcripts captured ✓.
- Assembly surface: driver-name strict tokens ✓ (emission verified); containment enforcement present; ambiguous-artifact detection present — emission output structure satisfies by construction (52 se-files + manifest emitted green).

## Consolidated adjudication request shape

Items 2+3 are procedure-enumeration gaps with clean post-hoc semantics (content measurement, honest timestamps, byte-identical targets). Item 1 is the only genuinely structural question — same resolution pattern as RC-E1/treeState (certified-unit-aware machinery iteration) or an oracle-layer acceptance of preSupplementationPinPurity as the superseding evidence, per CTO preference. Recommend single consolidated machinery+procedure pass exactly per the MC-30 batching doctrine that closed the driver layer in one cycle.

Environment remains held byte-frozen. Post-adjudication execution is minutes-scale.

— security-reviewer, operator seat, 2026-12-19T23:45Z
