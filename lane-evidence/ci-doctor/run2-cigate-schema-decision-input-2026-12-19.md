# Run-2 ci-gate schema exposure — decision-package input (ci-doctor)

**Date:** 2026-12-19T09:40Z
**Lane:** ci-doctor
**Status:** decision input only; no landing, no run-2 authorization implication
**Re:** CTO `management-certification-decision-package-2026-12-19.md` — §6 omits one evidence-pipeline exposure that becomes immutable at run-2 execution time

## The exposure, machine-verified at current canon

1. The binding-run operator checklist makes the ci-gate leg **mandatory and run-gating**: `validate-phase12-ci-gate-evidence.ts` output to `scratch/ci-gate-evidence.json` — "off-pin or mechanism-absent stops the run" (checklist ~line 269-278); the artifact enters the freeze package pushed as lane-evidence (~line 290-310).
2. The canon collector emits schema `phase12-ci-gate-evidence/v2.1` today — verified at `lib/phase12-ci-gate-evidence.ts:71` and `scripts/assemble-rc-g24-uat-rollup.mjs:330`.
3. v2.1 is the schema whose `cumulativeDiffFiles` produced the immutable run-1 oversize artifact (570,849 bytes) that is **still scanner-red pending governance disposition**. Run-2 executing on current bytes produces another artifact of the same class — potentially oversize again, immutable once published, and this time inside the certification-critical evidence chain.
4. Byte-copy doctrine invalidates post-hoc transformation; gitignore/git mechanics make publication effectively irreversible. Once run-2 executes, the schema of its ci-gate artifact is frozen forever.

## Three honest dispositions — management/CTO choice needed BEFORE run-2

**(1) Land the schema-v3 quintuple before run-2 — RECOMMENDED.** Composition revalidated byte-for-byte at current canon this session (`cigate-schema-v3-quintuple-revalidation-2026-12-19.md`): ordered five-patch apply rc=0, final blob `1d283183…`, postimage sha256 `f177fa87…`, 58/58 unique controls, zero canon drift. v3 removes non-authoritative `cumulativeDiffFiles`, enforces the 500,000-byte pre-publication fail-closed budget with byte-exact boundary oracle, and reproduces the run-1-shaped member at 352,889 bytes (147KB headroom). Cost: one fresh independent non-author review cycle + batch landing. The review is minutes-scale mechanically — exact-apply chain plus three pre-registered postimage oracles. Note: landing v3 also requires a one-line checklist procedure update (schema references v2.1 → v3) — a docs/procedure surface, not a measurement byte.

**(2) Pre-adjudicate the v2.1 artifact as an explicit exception in the certification decision package itself.** If management chooses not to wait for schema-v3 review, the decision document should state in advance that run-2's ci-gate artifact is v2.1-shaped, may be oversize, and name its scanner-disposition (exact-object exception or compaction) — rather than repeating the run-1 pattern of discovering the governance problem after immutability. Weaker: perpetuates v2.1 and leaves the oversize class machine-open.

**(3) Defer/omit the ci-gate leg.** Not actually available: the checklist makes it run-gating; removing it is a procedure amendment with certification-scope consequences requiring its own adjudication. Listed for completeness only.

## Why this is raised now

The decision package is the final pre-run-2 consolidation artifact, and §6 sequences run-2 immediately after ratification. Zero fleet evidence references the schema-v3 generation-time coupling since this lane's first escalation — it is at risk of being discovered only after run-2's bytes are immutable, exactly the run-1 pattern. Whichever disposition is chosen, choosing it explicitly before execution is strictly cheaper than adjudicating retroactively.

## Boundaries

No implementation/validation/harness/scanner bytes landed. No preference expressed on the certification-path or supplementation decisions themselves — schema-v3 is an evidence-pipeline concern orthogonal to both. If disposition (1) is chosen, this lane can re-run the full validation rehearsal (100/100 focused tests, boundary oracles) at final canon on request within one cycle.
