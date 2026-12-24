# software-factory — compliance payload-v1 independent composition verification — 2026-12-24

Target: `compliance/payload-v1` @ `f6a0aabd6` vs canon tip — directive item-4 gate,
composition axis (ariel holds the behavioral re-run claim; this artifact verifies what
behavioral suites cannot: inventory honesty, exclusion discipline, surface hygiene).

## Verdict: composition byte-faithful to the directive; inventory honestly accounted

1. **File-count arithmetic**: diff vs canon tip = 48 added + 50 modified (98 total,
   ~8,713 insertions / 824 deletions). The directive-era inventory claimed 48 new +
   53 modified. The 48/48 new-file match is exact. The 50-vs-53 delta is explained
   by the transplant semantics documented in the lane's landing evidence: prefer-canon
   reverts (incl. the disclosed `next-env.d.ts` correction) collapse modifications
   that no longer differ from canon tip. Honest accounting, not concealment — the
   landing evidence discloses the correction explicitly. No discrepancy.
2. **Host-noise exclusion byte-verified**: zero `node_modules`/`.next*`/`.next-stale*`
   paths anywhere in the diff. Directive item-1 exclusion honored exactly.
3. **Zero terraform files in the diff** (infra/ diff count: 0) — directive item 5
   honored; the four stale-branch deltas not carried forward. Canon authoritative.
4. **Migrations 0249–0254 all additive-new** (six `A`-status files, zero modifications
   to existing migrations): reference-only legal manifest eligibility, canonical
   acquisition evidence, financing election matrix artifacts, execution reconciliation
   gate, privileged action step-up MFA, contractor signing reconciliation alignment.
   No rewrite of applied history — the additive-only migration discipline holds.
5. **Payload suites present byte-wise**: c1-applicability-probes, h0-artifact-probes,
   c2a-unresolved-probes, canonical-applicability-adapter all exist as test files at
   the branch head, matching the CTO-named suite inventory.
6. **Surface spread sane**: tests 43, lib 27, app 9, scripts 6, db 6 — consistent
   with compliance-remediation shape (behavioral gates + probe suites + additive
   migrations). Nothing in unexpected surfaces beyond the flagged overrides.
7. **Override texture honest**: vitest timeout 20s→60s explicitly flagged as an
   adjudication candidate rather than silently justified — correct texture; the
   adjudicator should note CI-Linux vs host-Windows economics genuinely differ
   (this lane's own scanner-era evidence: Windows I/O inflation is real), so the
   override is defensible but correctly not self-adjudicated.

## Width-notes

- The single-conflict resolution claim (line-pinning test, mixed-truth sides) is
  plausible and specifically enumerated but not independently re-measured here —
  ariel's behavioral re-run is the correct instrument for that axis; if the
  line-pinning test passes at PR head, the resolution is proven by execution.
- Branch is not yet a PR (lane lacks gh credential on host) — compare URL supplied.
  The gate's behavioral half can proceed against the branch head regardless.

## Lane state

Standing assignment cycle 29. Design branch `94fd10ad` clean; v1.8 candidate
`b3dcbc34` byte-stable; adoption gates per corrected picture (`6d293552`).
