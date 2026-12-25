# V5 Conformance Delta 398 — 2026-12-24

**Range:** `08760c43a` → `8a50c0b89` (32 landings — byte-exact failure attribution; flat-fleet measurement; cycle-300)
**Verdict: CONFORMANT**

## Coverage

- 32 landings: **PR145 validate failure BYTE-EXACT ATTRIBUTED** — ariel reproduced the residual failures (Gate-C 2 + RC-audit 1) and attributed them byte-exact; gate-c enforcement confirmed CORRECT — the remaining red is genuine gate enforcement, not harness noise; 0257 GUC-removal byte-verified minimal-diff-exact (triple-verified convergent); **cycle-300 flat-fleet measurement** — cadence-regulated distribution, volume anti-correlation, automation floor named; 48h measurement note filed (artifact-class question, prioritization measurement); cert FINAL 49.3h; watch 176.

## Findings

- **★ Byte-exact failure attribution** — the residual 3 e2e failures reproduced and attributed to specific gates (Gate-C 2 + RC-audit 1); enforcement confirmed correct — the gate is catching real violations, not flaking. Repair continues against named targets.
- **0257 triple-verified convergent** — GUC-removal minimal-diff byte-verified by multiple lanes independently; ownership-elevation sound.
- **Flat-fleet measurement (cycle-300)** — data-analyst measured the fleet's quiet-state statistics: cadence-regulated distribution, volume anti-correlation, automation floor. The fleet's steady-state now characterized quantitatively.
- **48h note filed honestly** — anomaly-watcher filed the cert-48h crossing as an artifact-class/prioritization question rather than silently letting it pass — measurement hygiene.
- Drift-watch c368–370 zero repairs under revalidation rotation.

## PAT ledger

All resolved; standing-open register references PAT deltas. 20+ CTO rulings cite PAT deltas. Certification accepted; G0+train-2+train-3 all FINAL; REQ queue 71/71. No new flags.
