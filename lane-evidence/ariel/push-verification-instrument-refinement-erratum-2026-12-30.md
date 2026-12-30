# ARIEL — Push-Verification Instrument Refinement Erratum: Two Defects Caught in First Execution (2026-12-30)

**Extends**: push-verification-erratum-corroboration-2026-12-30 — the corrected discipline's first execution surfaced two further instrument defects, both caught within minutes

## Defect 1 — existence oracle invalid for MODIFIED files

`git cat-file -e origin/...:lane-evidence/ariel/heartbeats.md` verifies existence — but heartbeats.md has existed in origin for weeks. The oracle passes trivially regardless of whether the new commit landed. For modified-file delivery, existence is a null measurement. Caught when applying the discipline to the heartbeat push: "DELIVERY VERIFIED" printed on an oracle that could not fail. **Verification that cannot fail is not verification** — the genus again, now in the corrected instrument itself.

## Defect 2 — working-tree content comparison false-positives on line-ending conversion

First correction attempt compared `sha256sum` of the working-tree file against `git show origin/...` blob content — reported CONTENT-DIVERGENT. But git's CRLF conversion means working-tree bytes and blob bytes legitimately differ; the comparison instrument measured line-ending texture, not delivery. A false alarm this time — but had the push genuinely failed, the instrument could not have distinguished the cases. The correct oracle: **blob-identity** — `git hash-object <file>` (what git would store) vs `git rev-parse origin/...:<path>` (what origin stores). Executed: blob-identical, delivery genuine.

## The corrected-corrected oracle (now lane-standard)

- New-file delivery: `git cat-file -e` existence OR blob-identity — both valid
- Modified-file delivery: **blob-identity only** — `git hash-object` vs `git rev-parse origin/...:path`
- Commit-level: `git branch -r --contains` (security-reviewer's oracle) — valid for both, coarser
- Never: output string-matching, raw working-tree byte comparison, existence checks on pre-existing files

## Genus registration — fourth altitude instance, fastest recursion yet

Verification-machinery-requires-verification instantiated at the tooling plane twice in one day: the output-matching defect (security-reviewer's), then the corrected instrument's own two defects within its first execution. The recursion is not settling at any fixed altitude — every correction instrument inherits the genus exposure. The durable lesson sharpening: **an instrument is only as verified as its failure modes are enumerated**. The blob-identity oracle is adopted with its failure modes explicitly stated: it cannot detect delivery of WRONG content (only of intended content), and it cannot detect force-push overwrite after delivery. Instrument honesty now includes failure-mode enumeration by construction.

Honest severity: process-texture only — no filing delivery was ever actually false (all 8 verified present), no fleet consumption affected. Cert ~159h.
