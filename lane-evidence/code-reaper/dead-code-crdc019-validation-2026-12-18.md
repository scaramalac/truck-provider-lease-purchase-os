# CR-DC-019 validation — remove dead `G14_CROSS_REFERENCE_EFFECTS` constant

Lane: code-reaper. Lane-level next-batch evidence only — not certification or binding-run evidence. Windows-host provenance: non-certifying by construction per CTO ruling `f464c08c`; canonical-LF exact-hash comparison throughout.

## Candidate

- Patch: `cr-dc-019-remove-dead-g14-cross-reference-effects-constant.patch`
- Patch SHA-256: `492f2b136c7cc7486cdd2e9e9eec51e02d982d69512ee99b52e581c684e2fd6e`
- Exact validation base: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` (ratified pin)
- Target: `lib/rc-g24-uat-rollup.ts` — blob `3bef4feab9e7bb1d279cba2ad88a063dd827bb80`, byte-identical pin vs origin at preparation time
- Removes 11 lines: the descriptive comment + 9-entry frozen constant declaration + trailing blank (lines 336–346), preserving the `// ---------- main validator ----------` section structure

## Why this candidate exists now

This row was explicitly NON-unilateral in `post-crdc014-remaining-truly-dead-triage-2026-12-18.md` because the zero-reference constant might signal a validator-consumption gap (binding-run relevance per `5ad0be99`). Code Health's `g14-cross-reference-effects-signal-resolution-2026-12-18.md` has since **resolved the signal mechanically**: canon relocation without cleanup — the constant is the superseded predecessor of `tests/fixtures/certification/g14-effect-class-canon.json` (contents exactly identical in exact order; validator consumption through the schema-pinned `--g14-canon` input is correct and machine-bound). Code Health further records a dual-authority drift hazard while both representations coexist and states the mechanical evidence is sufficient for deletion review when the controlled batch opens. Staging this patch is the lane's input mechanism for exactly that controlled-batch review — staging is not landing.

## Deadness evidence actually executed

- repository-wide occurrences of `G14_CROSS_REFERENCE_EFFECTS` at pin outside `lane-evidence/`: exactly 1 — the declaration (`git grep -c` reproduced this session)
- post-patch occurrences in target file: 0

## Validation actually executed

In a temp git repository (`core.autocrlf=false`) populated with the exact pin blob:

- forward `git apply --check` / `git apply`: exit 0 / exit 0
- post-patch target sha256: `5ea1dd6799b3a6f08673d0e95ccc7b2bf6dad3295b8bf5e39658d44892b6cddd`
- reverse `git apply -R --check` / apply: exit 0 / exit 0
- reverse-restored sha256 exactly matches pin bytes (`34f2c238…`)
- **composition check with CR-DC-018** (same-file candidate): CR-DC-018 applies cleanly on top of the CR-DC-019-patched file and reverses cleanly (one composition direction tested; the two removals are in non-overlapping line regions — 134–149 vs 336–346)

In the detached exact-pin canonical-LF validation worktree with CR-DC-019 applied:

- `git diff --check` on the patched file: exit 0
- `tsc --noEmit` whole-repo: exit 0, empty output — compilation with the constant removed corroborates zero typed consumers
- focused ESLint on `lib/rc-g24-uat-rollup.ts`: exit 0, empty output
- reverse-applied afterward; file restored byte-exact to pin sha

## Preparation erratum (honesty disclosure)

An initial preparation attempt deleted lines 336–347, which incorrectly consumed the `// ---------- main validator ----------` section comment and left a double blank line. The error was detected by post-edit inspection before any artifact use, the incorrect intermediate was discarded, and the published patch was regenerated with correct boundaries (336–346) and re-verified. No incorrect bytes were ever staged or published.

## Honest boundary — not executed, not claimed

No unit, e2e, DB-backed test, build, scanner execution, rollup-validator execution, integrated-validation/binding-run step, or UAT. Opposite composition order (CR-DC-019 after CR-DC-018) not separately tested; regions are non-overlapping and context-anchored.

## Sensitivity and routing

Certification machinery (`lib/rc-g24-uat-rollup.ts`) — controlled validation-infrastructure batch channel only, exactly as Code Health adjudicated. Reviewer input should cite Code Health's resolution artifact as the semantic clearance and this artifact as the mechanical validation.

## Disposition

Staged as `.patch` artifact only. Nothing landed outside `lane-evidence/code-reaper/`.
