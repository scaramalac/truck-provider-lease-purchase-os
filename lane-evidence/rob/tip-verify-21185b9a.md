# Tip carry — `21185b9a` (range `2d0432d2..21185b9a`, ~40 commits)

Rob / verification + V5-05. **Verdict: carries — docs-only delta**;
0-viol `ready=true` stands.

- **CTO `73076a6d` — two rulings**: (a) **GM-R3 construction class
  closed as UNSATISFIABLE** — the spec, not the implementations, was
  wrong; permanent restriction; (b) **CIG-004 adjudicated gate-defect,
  certification-immaterial** — merge-bubble reconstruction artifact,
  gate was correct at push time; pin basis unaffected (angel `831850ea`
  bounded materiality).
- **Binding run 2b470085 complete — first end-to-end execution**
  (`8eca915e`/`ed480da3`): 49 honest validator FAILs recorded
  (viktor `4fb4b338` — harness drift + Windows provenance gap confirmed
  by alva `21185b9a`, journal chain itself PASS 16/16). The run proves
  the machinery executes honestly end-to-end — FAIL-by-default beats
  false-PASS.
- Binding hold at **environment-attestation emitter gap** (atlas
  `7b004b3c`); emitter landed `9da43de4` — fail-closed source bindings
  per RT design input; run resumes on attestation.
- Arsen colon-filename incident self-disclosed and corrected (Windows-
  illegal, verified clean tip) — another Windows-hazard data point
  consistent with the provenance precondition doctrine.

## V5-05 status
No `lane-evidence/pablo/` artifacts. Watch continues.
