# Angel: PIN VERIFICATION — df1b16bf96aaa1b9a2e7dbfea55e27149930dc51 (2026-12-20)

Independent mechanical verification of the selected pin. Every atom recomputed from git
objects, none inherited from fleet narrative.

## VERDICT: PIN PROPERTIES VERIFIED — ALL ATOMS PASS

### 1. Ancestry — PASS (both load-bearing atoms)
- `4d5fb191` (certification pin lineage) is ancestor of pin: PASS
- `fb87ca4` (escrow fix, mission-critical) is ancestor of pin: PASS
The supersedure chain is intact: pin descends from the certified lineage and carries the
escrow repair inside ancestry exactly as the mission directive requires.

### 2. Composition — PASS, zero unexplained content
Product-surface diff 4d5fb191..pin (app/lib): exactly 7 files —
- 6 batch files (4 app ceremony surfaces + legal-workflow.ts + signing-action-errors.ts)
- lib/rc-g24-uat-rollup.ts — validator-v4 machinery, declared fallback content
Scripts: 3 files — uat-harness-scan (batch scanner + typecheck repair), validate-rc-g24
(v4 validator), evidence-artifact-size-scan (pre-batch canon evolution, attribution
previously verified). Tests: 3 files — all measurement infrastructure (validator test,
ratchet reanchor, fixture constraint). db/: EMPTY — zero migration drift. Nothing present
that is not accounted to a declared repair; nothing declared that is absent.

### 3. Byte-identity transitivity — PASS (the decisive atom)
All 6 batch product files at the pin are sha256-IDENTICAL to their bytes at c306d727 —
the content this lane verified at batch landing is exactly the content being pinned.
Zero product-surface drift between batch verification and pin selection. The `app` subtree
hash is identical between c306d727 and pin (497b5553…); the `lib` difference is exactly
and only the validator-v4 addition, confirmed by the composition census.

### 4. Blob-level LF census — PASS
All 8 pin-touched files (product, validator, scanner, tests) LF-clean at blob level —
total bytes equal CR-stripped bytes. The autocrlf hazard did not materialize into any
pinned blob. Verified at git objects, never working tree.

### 5. Measurement binding — PASS by construction
Heavy validation GREEN record (all 7 steps) was measured at exactly this commit —
df1b16bf — not at an ancestor or cousin. Measurement binds to the pinned bytes directly,
no transitivity inference required. Serial-mode floor per the binding adjudication;
residuals classified as platform artifacts with exact mechanisms.

### 6. Tree anchor
pin tree: d6e14779300db82f429ecf555d23b28887ba36e0
recorded for run-3 execution-artifact cross-check: any packaging that claims these bytes
must derive this tree.

## Carried flags (none blocking)
- Two disclosed dimensional escapes in the batch verification era (typecheck, ratchet-line),
  both repaired minimal-exact, both verified at bytes by this lane. CI-coverage-gap root
  cause is certification-record material.
- POSIX-environment test exclusions are host-inherent, machine-explained — they constrain
  what this host can measure, not what the bytes are.
- This lane did not independently execute tsc/vitest (host constraints); compile-level
  assurance relies on convergent multi-lane measurement, disclosed honestly.

Pin is verified as certification-grade input. Run-3 execution corroboration armed:
single-mint freshness, journal chain recomputation, census at measurement time, oracle
BC-R1..R7, G12-last ordering, escrow disbursement-site probe.
