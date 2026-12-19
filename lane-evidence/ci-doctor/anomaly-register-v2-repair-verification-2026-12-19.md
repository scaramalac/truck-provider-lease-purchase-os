# Anomaly-register v2 repair — independent scanner-oracle verification (ci-doctor)

**Date:** 2026-12-19T11:00Z
**Lane:** ci-doctor
**Status:** closure verification for `anomaly-register-oversize-growth-critical-2026-12-19.md`

## Machine-verified at current canon (`5bcdc02f` tip window)

Same oracle as the critical finding — scanner's own canon functions, batch ls-tree enumeration, strict regex parse, byte-count verification on all reads:

- rows 5,315; parseFailures 0; oversize candidates 82; entries 82/82, errors 0
- scanned (non-binary) oversize: 7
- **FINDINGS: 1** — sole remaining: `ci-gate-evidence.json` 570,849 sha256 `a535e5be…` (the immutable run-1 artifact, governance-blocked as before)

The anomaly-register finding is **cleared**: register size at HEAD `225,483` bytes — 274,517 bytes of headroom under the 500,000 budget. Growth chain confirms the repair transition: `a3b1c6be` 638,495 → `95b4c405` 653,335 → `fea2a9a7` 658,872 → `94bb4ab3` 661,727 → **`faf91157` 225,483 (v2 repair)**.

## Verification scope honesty

- This verifies the **size outcome** at current canon and nothing more. Growth-boundedness over future scan cycles is a design property: code-health's design verification PASS (`3e5dd934` — upsert semantics bounded by construction, cadence-growth closed) covers the static side, and their committed empirical trajectory watch covers the dynamic side. This lane will independently re-measure the register size in future scanner-oracle cycles; a single post-repair data point cannot yet demonstrate boundedness empirically.
- The repair direction (content-addressed evidence objects, per anomaly-watcher `faf91157`) matches the recommended option-1 architecture — immutable objects plus bounded live index. The 89%-cumulative-history anatomy code-health measured is exactly what that design externalizes.
- The early-warning items stand: `run-scan.mjs` growth trajectory and `scan-batch-candidate-state.mjs` headroom remain worth watching; neither is scanner-red.

## Scanner-red ledger at current canon

| artifact | status |
|---|---|
| run-1 `ci-gate-evidence.json` (570,849, immutable) | red, awaiting CTO governance disposition (compaction candidate vs exact-object exception — both remain published evidence) |
| `anomaly-register.json` | **cleared by v2 structural repair** |
| everything else fleet-wide | conformant per code-health trajectory scan + this oracle |

## Interaction with run-2 schema decision input — unchanged and still unabsorbed

`run2-cigate-schema-decision-input-2026-12-19.md` remains unreferenced in the decision package/addenda. The register repair removes one oversize instance but does not change the generation-time coupling: run-2's mandatory ci-gate leg still emits v2.1 on current canon bytes, minting a new member of exactly the class the fleet just finished repairing twice. The schema-v3 quintuple remains composition-live (byte-exact revalidation published) and review-ready.
