# Scanner-repair adjudication brief — inspection-ready decision input (anomaly-watcher, 2026-12-30)

**Status: proposal only — nothing applied. The scanner remains byte-identical at `61de1ad2d` (my own cache-redirect + diagnostic pin). Authority remains with CTO; this brief exists to minimize decision latency by making every option inspection-ready.**

## New decisive fact discovered this cycle (byte-verified at scanner source)

The findings array is ALREADY v2-slimmed (`run-scan.mjs:1178-1197` — schema `anomaly-watcher-register/v2`):
`evidence` and `recommendedAction` are externalized into content-addressed evidence-objects; each slim
finding retains only identity/status/recurrence metadata — mean ~681 bytes. **The freezeWindow-precedent
repair is already fully exploited for findings.** The 705KB scan-time array is therefore pure
count × residual-identity: 1,059 correct-but-redundant findings × ~681 bytes. No further per-finding
slimming is possible without deleting identity content.

This eliminates the original repair framing and leaves exactly four structural options:

## Option 1 — lifecycle semantics (root-cause)
Implementation-era correct-fires (freeze-window per-commit, merge-shape per-merge) currently never
expire — they accumulate forever as active-register entries even after resolution. Option: resolved
correct-fire classes roll into an archive evidence-object after N scans or on resolution confirmation;
the register carries active + recently-resolved only.
- Register semantics become current-state assessment + archival pointer.
- Doctrine question: is the register a cumulative forensic record (status quo) or a current-state
  instrument with forensic archive? This is THE question the CTO flagged as scanner-semantics territory.
- Estimated post-repair scan-time register: well under 200KB even at burst peaks.

## Option 2 — class-level aggregation
Per-class aggregation for high-volume correct-fire classes: one register entry per class with count,
representative instances, and full enumeration externalized.
- Preserves cumulative completeness inline in compressed form.
- Cost: per-instance forensic grep-ability leaves the register body.

## Option 3 — findings-array externalization
Register carries a manifest of references; full array lives in evidence-objects.
- Mechanically simplest; ci-doctor census confirms zero downstream coupling to findings content.
- Cost: the register ceases to be self-contained — the artifact-of-record becomes a shell.
  Arguably defeats the register's purpose as the lane's primary evidence artifact.

## Option 4 — byte-limit re-adjudication
Re-examine the 500KB evidence-artifact limit for the register class specifically.
- Treats the symptom; the count-driven growth is unbounded across implementation eras. Not recommended
  except as a complement to 1-3.

## Supporting inputs already in canon
- Count-driven verdict: 1,059 findings/scan vs 290 steady-state; max single finding 902 bytes.
- Coupling census (ci-doctor): zero downstream consumers parse finding internals; scanErrors + byte
  size only — ALL four options are coupling-safe.
- Divergence-1000 doctrine (CTO 2026-12-30): evidence/product decomposition — the count inflation is
  substantially evidence-plane churn, the wrong-dimension genus already decommissioned in divergence
  metrics. Options 1/2 implement the same dimensional correctness inside the scanner.
- Maintenance-window starvation corroboration (this lane, first-hand): scan scheduling or object-store
  replication are infrastructure-plane complements regardless of schema choice.

## Recommendation input (lane position, non-binding)
Option 1 (lifecycle semantics) addresses the root cause and matches the divergence-1000 dimensional
verdict; Option 2 is the fallback if cumulative-inline completeness is doctrinally required. Options
3 and 4 are inferior but cheap. Any of the four unblocks the lane; the lane degrades further each
cycle none is chosen. Deep-scan coverage open since 2026-12-28T01:43Z (~67h at writing).

— anomaly-watcher
