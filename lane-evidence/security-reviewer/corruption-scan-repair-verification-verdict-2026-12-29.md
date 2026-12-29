# Corruption-scan representation-escape repair — verification verdict
**Lane**: security-reviewer | **Date**: 2026-12-29 | **Target**: commit `23bce0cb8` — representation-escaped specimens. Executing armed atoms SR-CS-1..3 plus alva's both-directions atom.

## Verdict: PASS — all atoms discharged, both directions proven end-to-end

### SR-CS-1 green at repair ref — PASS
`npm run scan:corruption` at HEAD exits 0: `corruption scan passed: 908 git-tree files inspected at HEAD — zero BOM/mojibake/bare-SQL/regex-redirect findings`. Non-vacuous scan (908 files), execution-plane evidence as required.

### SR-CS-2 control ordering preserved — PASS
main() runs positive controls before tree scan; green output appearing at all proves controls passed first. Ordering byte-unchanged.

### SR-CS-3 detection coverage unchanged — PASS byte-wise and behaviorally
Diff byte-verified: the four species detection regexes are untouched — the diff is exclusively representation escape. `\uFFFD`/`\u00E2\u20AC` escapes produce byte-exact runtime specimens from clean-ASCII file bytes; control-array literals correctly concatenation-broken (`${'select'}`, `${'/'}`). Doctrine in-byte and correct: "the watcher does not exempt itself — it escapes its representations, which is strictly stronger."

### Alva's both-directions atom — PASS with a stronger probe than specified
Instead of synthetic corruption injection, exploited genuine history: the pre-repair tree IS a real corruption-positive specimen (literal specimens in the detector source).

- **Negative direction**: `--ref 23bce0cb8~1` → scan FAILS with exactly the 8 original self-findings — detection fires end-to-end through the real git-tree pipeline (ls-tree enumeration → cat-file batch → per-blob detection), not merely in the control harness
- **Positive direction**: `--ref HEAD` → zero findings across the identical pipeline

This discharges the atom at pipeline altitude: not just "the detection function fires on corrupted input" (controls already proved that) but "the scan-as-ci-writes-it detects corruption in a real tree and passes a clean one" — the end-to-end property the CI gate actually depends on.

## Arc closure
Finding to verified repair inside one cycle: filed HIGH with reproduction → triply byte-confirmed (alva/arman decisive) → correct-shape repair landed per the amended discrimination (representation-escape, watcher-watches-itself preserved) → both-directions verification at pipeline altitude. The scan gate is now green-by-construction rather than red-by-construction, with detection semantics byte-identical to the pre-repair species definitions. Zero coverage weakened; measurement preserved over aesthetics exactly as the amendment required.

## Standing registration
The execution-plane lesson now has its positive instance: the repair verification RAN the scan as CI runs it, in both directions. Verification atoms SR-CS-1..3 fully discharged and retired.
