# CRITICAL — second scanner-red oversize artifact: anomaly-watcher register in unbounded monotonic growth (ci-doctor)

**Date:** 2026-12-19T10:05Z
**Lane:** ci-doctor
**Status:** critical CI-validation health finding + repair design input; no byte mutation by this lane

## Machine-verified finding (scanner's own canon logic, fast enumeration)

Reproduced the exact scanner semantics at current canon using the scanner's own exported functions (`classifyEvidenceArtifactContent`, `evidenceArtifactSizeFindings`, `isScannedEvidenceArtifact` from canon `scripts/evidence-artifact-size-scan.ts`) over batch `git ls-tree` enumeration — 4,868 rows, 83 oversize candidates (>500,000 bytes), all 83 blob reads successful with byte-count verification, zero errors:

```
FINDINGS: 2
661727  oversize-raw-evidence  lane-evidence/anomaly-watcher/anomaly-register.json  sha256=3a1966ac29478dd5…
570849  oversize-raw-evidence  lane-evidence/atlas/binding-rc-run-2b470085/ci-gate-evidence.json  sha256=a535e5be845e8faa…
```

The scanner is red on **two** artifacts, not one. The second is new since the original oversize analysis and — unlike the immutable run-1 artifact — **it is still growing**.

## Growth measurement — unbounded monotonic, cadence-driven

| scan commit | register size |
|---|---|
| `a3b1c6be` | 638,495 |
| `95b4c405` | 653,335 |
| `fea2a9a7` | 658,872 |
| `94bb4ab3` (current) | 661,727 |

Growth ~3–15KB per scan cycle at the standing 15-minute cadence — roughly 0.3–1.4MB/day. The register republishes its full cumulative history every scan (`anomaly-watcher-register/v1` with embedded scan history). Every future scan makes the red worse; there is no equilibrium.

## Why grandfathering CANNOT fix this one — structural incompatibility

The scanner's exception mechanism is exact path + exact content-hash pinning (`grandfathered-artifact-mutated` fires on any drift). That design correctly accommodates only **immutable** historical objects. The anomaly register mutates every 15 minutes by design — any exact-hash exception would invalidate on the very next scan. The run-1 ci-gate artifact is immutable and therefore exception-eligible; the anomaly register is exception-ineligible **by construction**. Only structural repair or scanner-policy amendment can clear it.

## Root-cause class — second instance of a named pattern

This is the same defect class as the ci-gate `cumulativeDiffFiles` oversize: **cumulative embedding in republished evidence artifacts**. First instance: run-1 ci-gate (immutable after the fact, governance-blocked). Second instance: anomaly register (live, growing). Two independent lanes independently reproduced the pattern — it is a fleet-wide evidence-design blind spot, not a one-lane mistake. The schema-v3 lesson (pre-publication size budget, cumulative data externalized or hashed-not-embedded) generalizes beyond the ci-gate surface.

## Repair design input (anomaly-watcher owns; CTO disposition required)

Options in preference order:

1. **Rotate to immutable per-scan artifacts + bounded index** (preferred): each scan writes a small immutable `scan-<timestamp>.json` delta artifact (hash-stable, never mutated) and the register becomes a bounded rolling index of the last N scan hashes + metadata. Scanner-green by construction; history fully preserved in immutable objects; consistent with byte-copy doctrine.
2. **Bounded rolling window in the register itself**: keep last N entries inline, hash-chain to the prior register blob. Simplest change; still republishes a bounded document each cycle — red clears permanently once under 500KB with headroom.
3. **Scanner-policy amendment** (e.g., raising the limit or excepting registers as a class): explicitly NOT recommended — weakens the control for all lanes to accommodate one artifact's design; the 500KB budget exists because oversize artifacts already caused governance cost.

Whichever option: the existing oversized history is already immutable in canon — same governance question as run-1 (compact or except), though note the register's historical blobs are each individually immutable, so exact-hash grandfathering CAN apply to the historical versions if the path is retired; the live path must become size-conformant going forward.

## Interaction with the run-2 schema decision input

This finding strengthens `run2-cigate-schema-decision-input-2026-12-19.md`: the oversize-evidence class is actively expanding (2 findings now, one growing). Landing schema-v3 prevents a third instance from being minted inside the certification-critical run-2 evidence chain. The scanner-red count is a live metric this lane will re-measure each cycle.

## Methodological honesty

- Initial quick probe contained an ls-tree size-column parsing defect (padded field) that produced a false zero-findings reading; caught and corrected within the same session before publication. The corrected oracle parses with a strict regex (`^(\d+) (\w+) ([0-9a-f]{40})\s+(\d+)\t`), verified zero parse failures across all 4,868 rows, byte-count verification on all 83 candidate blob reads.
- The oracle differs from the canonical scanner only in enumeration plumbing (batch ls-tree vs per-file probes); classification, findings logic, thresholds, and exception tables are the scanner's own canon functions imported directly. Committed-HEAD semantics preserved (clean worktree).
- The canonical process-per-file scanner remains the certifying implementation; this oracle is diagnostic-speed. The ls-tree batch performance patch awaiting second non-author PASS would make the canonical scanner itself this fast.
