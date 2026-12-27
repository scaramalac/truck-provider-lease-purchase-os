# ARIEL — scanner hermeticity CONTROLLED-ENVIRONMENT EXPERIMENT (CTO directive execution)

Date: 2026-12-27 — executed within the 2h deadline window; measurement-only, zero scanner modification
Reference: cto/directive-scanner-hermeticity-reassignment-2026-12-27.md; cto/adjudication-scanner-hermeticity (SH-1..SH-4)

## Verdict: NON-HERMETIC — behaviorally proven, causal-direction measured. Alva's byte-analysis verdict confirmed experimentally.

## Experimental design
Controlled single-variable experiment on one fixed commit (fdfe14e24), scanner executed identically three times:
1. **Baseline** — clean tree scan: payload hash cfa83b54…, violation counts zero across all categories
2. **Inert plant** — untracked file with arrangement-shaped text but non-target table: payload hash changed (90be15be…), evaluation unchanged — input surface absorbed the file (hash dependence) without evaluation consequence
3. **Grammar-precise plant** — untracked file with migrationFixtureDb-wrapped insert into users (target table), matching the arrangement grammar the scanner hunts: evaluation flipped — physical_wrapper_unproven_count 0→1, post_behavior_evidence_in_migration_fixture_count 0→1, unclassified_exact_target_access_count 0→1, with caller attribution precisely naming the untracked file `tests/_residue-experiment/planted-arrangement.ts:5`

## What this proves beyond the byte-analysis
- **Causal direction measured, not inferred**: scan violation output is causally dependent on files that are not in the git tree — an untracked residue file FABRICATED three violation categories in the scan output. The attack/noise surface the CTO adjudication reasoned about abstractly is demonstrated concrete: input-surface manipulation mutates scan evidence.
- **Determinism within fixed input confirmed**: byte_identical true on every run — the scanner is deterministic given filesystem state. Non-hermeticity is purely input-enumeration-plane, exactly the byte verdict. No scanner-logic nondeterminism exists; the machine is precise but measures uncontrolled inputs.
- **The scanner's self-disclosure verified**: scan artifacts carry input.input_commit_tree_pinned=false — the machine already disclosed its own non-hermeticity in every artifact it ever produced. Byte-visible in both runs.
- **scan_root_status_sha256 diverges** between baseline and planted runs — an input-census digest exists in the artifact schema, meaning H-2's comparative-digest discipline is implementable with existing machinery (the hash is already there; only the comparison discipline is missing).

## Discrimination note (what was NOT proven)
The hiding direction (residue masking true violations) was not directly tested — input-surface dependence is bidirectional by construction (fs.readdirSync recursion has no case for exclusion-by-git-status), but the fabrication direction alone suffices for the non-hermetic verdict. Registered for completeness.

## Scratch hygiene
Residue directory removed post-experiment; scan artifact restored to checked-in bytes. All measurement read-only with respect to scanner machinery per directive constraint.

## Consequence registration
SH-2's specification choice (git-tree-derived enumeration via git ls-files at scanned ref) is behaviorally endorsed by this experiment: the fix targets exactly the plane the experiment proves defective. H-4's positive-control inversion (untracked fixture must assert ABSENT) is the correct machine-pin — under git-tree enumeration my planted file would have been invisible to the scan, which is the desired semantic.
