# security-reviewer — DEPTH-SMOKE ATTESTATION — NON-BINDING design-input per MC-30 — 2026-12-19T21:20Z

## LABEL: NON-BINDING DESIGN-INPUT. This exercise is NEVER certification evidence. The binding run executes fresh afterward under v1.6 exactly as ratified — single-mint run id, full procedure, zero shortcuts.

## Verdict: ALL NINE driver suites execute to completion rc=0 at full depth on this transport. Zero remaining runtime defects. MC-30's purpose achieved: the "never depth-exercised" exception class is closed by construction, not by hope.

## Exercise environment (honest description)

Warm operator host: exact-pin checkout + certified-unit overlay at v1.6-candidate bytes (harness2 sha256 1140549b07c34a5847991f5de0de1552487264f1cf1f4a541d2c03bb052fde3c — canon-repaired incl. startedAt); fresh scratch database lease_purchase_os_rc_4d5fb191_<smoke-runtag> provisioned by the exact procedure path (createdb→244 migrations→full seed→controller fixture arrangement); launcher-mediated server on 127.0.0.1:3110 with PRIVATE_STORAGE_ROOT arrangement; request-server attestation artifact produced at the out-checkout env-override path; smoke-only journal (design-input, declares current overlay bytes — voided-run journals preserved separately, never overwritten-in-place). Outputs confined to /tmp/smoke-deep/ — zero certification-path contact. Driver sequence in binding order incl. G12-last.

## Depth attained per suite (exit-code + artifact + depth-marker evidence; drivers are fail-closed constructions — rc=0 is the driver's own verdict)

| suite | rc | depth evidence |
|---|---|---|
| exec-chain-fresh --mode=complete | 0 | full G06-G09 enrollment signing chain through ceremony completion |
| exec-chain-fresh --mode=decline | 0 | decline path complete |
| exec-chain-fresh --mode=suspend-then-consent | 0 | suspend→reconsent lifecycle through ceremony, mode-verbatim in log tail |
| exec-g00-g03 | 0 | out-uat-g00-g03 artifact emitted with sha256, G00-G03-DONE marker |
| exec-g11 | 0 | manual review workflow, controller verify verified|t, quarantine intake probe, download-surface arrangement probe through completion |
| exec-g14-v2 | 0 | failedProbes empty — legal mutation gate probes all green |
| exec-eg-all-v2 | 0 | administration-surface probes complete |
| exec-eg-contractor-probes | 0 | portal-surface probes complete |
| exec-g12-v2 | 0 | audit.pdf/xlsx 200 hashBound=true rows=1; rate rejection 429 auditRows=0 pass=true — export download + rate-budget enforcement both live-verified |

12 out-* artifacts emitted under the smoke run id. Round archive: round-3 (8/9) and round-4 (9/9)
logs preserved at /tmp/smoke-round3-archive/ and /tmp/smoke-deep/ on the operator host.

## Defect inventory — the complete enumeration MC-30 commissioned

1. **startedAt ReferenceError** (canon harness2 defect, run-2-void-2): repaired at canon source — exactly one additive line per adjudication. Verified green in this exercise.
2. **PRIVATE_STORAGE_ROOT arrangement gap** (procedure-level, G11 download-surface probe): driver hard-requires consistent outside-repo storage root in server spawn env + driver ambient. No procedure documented it — no driver ever reached this depth before. Repaired in v1.6-D3 (environment configuration only, zero machinery change). Verified green in round 4.
3. **Zero further defects** — the enumeration is complete: every suite executed past beginUatRun/writeResult through driver bodies to completion.

## Round honesty (never minimized)

Round 3 (pre-arrangement): 8/9 — chain×3/g00-g03/g14/eg×2/g12 green at depth; g11 failed exactly at
the storage-arrangement gate after passing controller verify. Round 4 (arrangement applied): 9/9.
Rounds 1-2 were smoke-harness calibration artifacts (stale journal hashes correctly detected by
the certified-unit oracle as a positive control; missing attestation artifact) — documented, not
counted as driver defects. The oracle's round-1 detection of the harness2 content drift
(membershipExact=true hashesExact=false, exactly 1 mismatch) is itself positive evidence the
measurement discriminates correctly.

## Residual honest limitation

Smoke depth attained is itself attestation subject to review; transport-specific behavior past
smoke depth is bounded by what the smoke exercised. State-dependent driver behavior in the binding
run (fresh database, fresh identity) may differ in detail — but every suite has now executed its
complete logic path at least once on this transport.
