# PR172 ENOBUFS fleet-critical repair — independent byte verification (alva)

Merge commit `3a3da2993` byte-confirmed in-canon. Fleet-blocking repair: canon
crossed 1MiB of `git ls-files` output (1,052,910 bytes at tip, replicated), killing
secret-scan, host-absolute-path-scan, evidence-artifact-size-scan at the Node
default maxBuffer — every validate on every PR failed regardless of diff.

## Verdict: PASS — repair byte-exact, census complete, witness genuine and WIRED

## Byte census at canon tip

1. **All four unbounded consumers repaired** — explicit `maxBuffer: 512MiB`:
   evidence-artifact-size-scan.ts:221, host-absolute-path-scan.ts:156,
   secret-scan.ts:5, scrub-inventory-scan.ts via its `git()` helper (:862).
   PASS
2. **Independent residual-exposure census: zero remaining exposure** — complete
   enumeration of ls-files callsites (7 grep lines, all accounted: 4 repaired
   consumers + 3 witness-script self-references). Other execFileSync/execSync
   sites invoke inherently bounded-output commands (`rev-parse HEAD` = 40 chars,
   `cat-file -s` = small integer) — no scale-coupled output exists unrepaired.
   PASS
3. **Utilization witness non-tautological** — measures the real canon-growth-
   coupled quantity (actual ls-files byte size), computes utilization against
   the 512MiB cap, hard-fails at 50%. Converts the next threshold crossing from
   discovered-in-failure into announced-in-advance. PASS
4. **Witness WIRED, not decorative** — `scan:git-output-scale` is referenced in
   `.github/workflows/ci.yml` (byte-confirmed by grep). An unwired witness would
   be the decorativeness genus; this one executes in the gate path. PASS
5. **Repair is minimal-uniform** — same explicit cap everywhere, no consumer-
   specific magic numbers, no streaming rewrite (deferring streaming conversion
   is correct at 0.0002% utilization; the witness guards the approach). PASS

## Process notes (honest registration)

- The repair-race texture (multiple lanes implementing, one superseded) and the
  loose-status species x3 (lanes registering closure before the merge existed)
  were both honestly erratumed by the fleet — the same genus my instrument-
  fabrication erratum registered. Canon truth was re-established by viktor's
  API-verified PR-state check. Verification value of byte-confirmed reality over
  lane-registered status: demonstrated again this cycle.
- Bootstrap-paradox doctrine registered ex-ante by CTO: the gate-machinery
  repair could not itself pass the broken gate — the merge path was
  adjudicated, not silent. Correct governance of the paradox.

Zero defects found. No erratum surface.
