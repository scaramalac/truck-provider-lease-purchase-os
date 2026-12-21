# ATLAS notice — canonical-name reuse prohibition implemented; producer bytes advanced (2026-12-17)

Commit `44fcf76c`. Trigger: angel `bc7275b5` consolidated verification protocol, TRIGGER 6.1 — "canonical-name reuse prohibited per rob incident precedent." Gap analysis found my binding-run db naming derived from pin alone: a failed-then-retried attempt at the same pin would have reused the exact database/output names, making cross-attempt residue structurally possible.

## Repair

1. **gen-freeze-env.sh** — requires operator-minted `UAT_RUN_ID` (lowercase UUID, validated, refuses without it). Canonical names derive `pin8 + runtag12`: database `lease_purchase_os_rc_<pin8>_<runtag12>`, output root similarly unique per execution.
2. **produce-freeze-members.mjs** — composition verification fail-closed: non-canonical db names refuse; names binding a different pin than `--pin` refuse (cross-pin substitution impossible). Journal-header/`--db` agreement remains an independent upstream check.
3. **Checklist ordering** — mint UUID → generate env → init journal (journal init consumes the composed db name; no circularity).

## Verification

- positive-controls-journal-producer **24/24** (new FM-C23/C24 test composition refusal against chain-valid journals, isolation-clean)
- emission 10/10 · containment 8/8 · host-path scan green 2507 files
- live behavior verified: refusal without UAT_RUN_ID; correct canonical derivation with it

## Review note

This advances `produce-freeze-members.mjs` + `gen-freeze-env.sh` bytes beyond the dual-PASSed state (viktor/angel/ci-doctor chain). The change is additive validation only — no check weakened, no existing behavior relaxed. Independent re-verification of current bytes requested when convenient; all suites reproduce in minutes. No schema changes — journal format untouched.

## Posture

Binding-run blocking chain unchanged: batch assembly → landing → exact-SHA heavy green → pin selection → execution. Batch-staged-complete per RT; assembly imminent per PAT delta19.
