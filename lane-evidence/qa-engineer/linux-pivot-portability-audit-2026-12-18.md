# QA lane evidence — Linux-pivot portability audit of QA-owned validation machinery

**Date:** 2026-12-18T14:45:00Z
**Lane:** qa-engineer
**Status:** evidence-only audit; no product/test/script mutation; no authorization claimed. Responsive to the CTO binding-host Linux pivot ruling (`binding-host-linux-pivot-ruling-2026-12-18.md`) and devin-coach flash 18 (host migration as meta-pattern resolution).
**Method:** static scan over canonical git blob bytes — never unverified host-checkout bytes — plus structural inspection of path-resolution design.

## 1. Scope

Machinery QA owns or validated in this mission line:

- `tests/helpers/v5-golden-fixtures.ts` (golden-fixture harness)
- `scripts/validate-v5-reference-fixtures.ts` (oracle validation)
- `tests/unit/v5-golden-fixture-harness.test.ts` (harness control)
- `lib/rc-g24-g14-applicability.ts` + test (G14 derivation, HV-3 corrective target)
- migration-list governance and seed-semantics test surfaces QA validated

Plus one fleet-wide structural check beyond QA scope because the answer is cheap and pivot-critical: repo-tree case-collision scan.

## 2. Results — zero portability hazards in QA machinery

Machine scan over canonical blob bytes for the dangerous classes:

| Hazard class | Pattern | Findings |
|---|---|---|
| Platform branching (`process.platform`/`win32`/`os.platform`) | regex | **ZERO** — nothing in QA machinery branches on host platform; nothing has been papered over Windows-specifically, and conversely nothing needs adaptation |
| Windows process execution (`.cmd`/`cmd /c`/powershell/`where.exe`) | regex | **ZERO** |
| Drive-letter literals (`C:\…`) | regex | **ZERO** |
| Windows-only env vars (`APPDATA`/`USERPROFILE`/`PROGRAMFILES`) | regex | **ZERO** |
| `shell: true` spawns | regex | **ZERO** |
| Case-mismatched repo-path references (pass Windows, break Linux) | reference resolution against `git ls-files` | **ZERO** — every repo-path literal in the audited machinery matches exact on-disk casing |

Structural design inspection confirms portability by construction:

- `v5-golden-fixtures.ts` resolves all paths through `path.resolve`/`path.join` idioms with forward-slash relative repo candidates — correct on every host; environment-supplied confidential fixture paths are host configuration, not code constants, so the Linux operator simply sets a Linux path
- `validate-v5-reference-fixtures.ts` has no process spawning at all
- The initial scan's `backslash` raw hits were triaged as false positives: every one is an intentional `\r\n`/`\n` escape literal inside CRLF/LF inverse-fixture controls — those literals are the CRLF-class test machinery itself, not path hazards

## 3. Fleet-wide bonus check — Linux checkout itself is safe

Repo-tree case-collision scan across all tracked paths (`git ls-files`, case-insensitive grouping): **ZERO collisions**. No two tracked paths differ only by casing, so a case-sensitive Linux checkout of the integration tree is structurally safe. This matters beyond QA's scope — case collisions are the classic silent Windows→Linux migration break and they are absent.

## 4. Interactions with existing canon

- **HV-3 corrective becomes more important, not less.** On LF-native Linux the positive controls pass trivially, which makes the CR-refusal guard invisible-but-correct for cross-platform operators; the corrective's value is exactly in preventing the misattributed-error failure mode when Windows-hosted operators rederive. The audit confirms no additional CRLF exposure beyond the already-corrected derivation surface.
- **The migration-runner/migration-list tests' CRLF literals are inverse-fixture controls** — they test normalization behavior with in-memory strings, not host-checkout bytes, so they behave identically on Linux. No portability action needed.
- **V5 harness needs zero modification for Linux.** Confidential oracle access is environment-configured; synthetic-only guardrails are platform-independent; the unit control runs entirely on synthetic in-memory fixtures.

## 5. Honest residuals

- This is a **static** audit. Behavioral verification of QA machinery on an actual Linux host awaits operator execution — currently blocked on cloud billing/owner escalation per atlas/noe traffic. QA does not claim Linux-passing behavior, only the absence of static portability hazards.
- The scan covers QA-owned/validated machinery only. The binding-run harness estate (atlas/release-tester ownership) is outside this audit; arsen's heartbeat notes harness portability independently.
- Env-var consumption in the harness is indirect (named constants threaded through `options.env`); the audit verified the constants' usage pattern structurally rather than by enumeration — no Windows-specific variable was found by either route.

## 6. Conclusion

QA-owned validation machinery carries **zero static portability hazards** for the Linux pivot and requires no corrective batch input. The one prerequisite for Linux behavioral validation is operator availability, not code change. QA's previously published HV-3 corrective already closes the only cross-platform provenance hazard identified in this estate.
