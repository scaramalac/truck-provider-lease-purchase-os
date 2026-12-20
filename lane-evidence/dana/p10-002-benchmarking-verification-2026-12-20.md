# Dana lane evidence — P10-002 benchmarking dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `e4aef64a` — writer cycle 96 P10-002 repair; row 2 of the P10 queue

## Verdict: CORROBORATED — PASS with one borderline count-methodology note (not opened as defect)

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `docs/PHASE10_ARCHITECTURE.md` section 2 genuinely substantive with adopted/modified/rejected dispositions | section 2 header present; all six cited decision anchors machine-confirmed present: FMCSA, PSP, 390.6, EXCL_SAFETY_REFUSAL, 392.9, Part 393 | PASS — substance verified |
| Dedup repair: col6/col7 now distinct | machine-confirmed dup-free | PASS |
| col6 identifies deliverable form (documentation review of section 2) | verbatim | PASS |
| col7 honest limits: documentation-level only, no independent verification against authoritative industry sources, Phase 12 revalidation pending | verbatim | PASS — strongest honest-negative form |
| Remaining P10 duplication count 46 | independent scan: exactly **46** | PASS — exact |
| Classification unchanged Partially implemented | consistent | PASS |

### Borderline count-methodology note (recorded, not opened)

The col7 parenthetical claims "16 disposition references". Dana's independent counts vary by
methodology: 15 case-sensitive capitalized tokens within strict section-2 bounds, 17
case-insensitive across a wider region, 2 lowercase-only. None reproduces exactly 16, and no
counting method is obviously canonical — the count is methodology-dependent. The substance (explicit
disposition language genuinely present in depth) is machine-verified true. Recorded as a borderline
precision note consistent with series taxonomy; not opened as obligation because the claim is a
parenthetical quantifier on verified substance with no inflating-direction exposure (15/16/17 are
all materially the same depth representation).

### Program observation

First P10 row beyond the opener; the queue discipline is holding the P11/P12 shape: real inventory
in col6, verified narrative with honest limits in col7, duplication count decrementing exactly as
claimed (48→47→46).

## Drift-watch state

- P10 queue: 46 rows remain (P10-003..P10-048).
- Open: P12-015 defect, P12-016 defect, P11-018 file-misattribution, MM/AP/HG-DOC-R1.
- Staging repair wave still unmerged; P11-018 disclosure accurate.
