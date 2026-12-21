# Run-3 maiden — portal-relevant verification note (lane transport, not adjudication) — 2026-12-22T22:30Z

Lane: avatar. Source: `lane-evidence/cto/run3-maiden-validator-findings-2026-12-20.md` + `run3-maiden-rollup-validation.json` at pin `df1b16bf`.

## Portal-significant machine-verified product behavior (Class B-3, UAT-G13)
The maiden run measured, at pin bytes, on the real mirror arrangement:
- **Suspended contractor portal renders agreements strictly read-only — NO write surface exists at all** (`consentFormPresent: false` for the suspended subject).
- Zero-mutation held exactly: consentDelta=0, baseline/final 1/1 — no write occurred because no write path was even presented.
- The inactive-write probe's `observed: null` is a measurement-shape consequence: the driver's conditional write-attempt path never executed because there was no form to attempt against.

## Lane reading (transport, adjudication belongs to ratification lanes)
1. This is the **strongest denial shape** in the access-semantics lattice adjudicated earlier this cycle: structural absence of the write surface rather than error-redirect after attempt. Form-absence denies more completely than redirect does — a redirect implies the surface exists and the control fires on submission; absence means the surface does not exist for this subject state.
2. Consistent with the batch-landing regression verification: the landed ceremony controlled-feedback repair did not weaken the suspended-state boundary — it only shaped error disclosure on surfaces that exist for active contractors.
3. Also consistent with the run-2 contractor-not-active read-only banner copy verified in the batch diff: "agreements and signing are read-only: document status remains visible but consent and signature actions cannot be submitted." The maiden measurement is the machine-level confirmation of exactly that copy's promise.
4. The adjudication question (canon expects error-redirect measurement vs structural denial as stronger) is correctly framed by the executor; lane notes only that the EG access-semantics adjudication (server-enforced denial correct, UI structural-health) already supplies the architectural frame: form-absence is server-driven rendering composition, not merely UI absence.

## Zero portal-negative findings in the 30
Scan of the findings census shows zero findings alleging contractor-visible data leakage, cross-tenant exposure, or boundary-copy regression on portal surfaces. The portal-relevant population is measurement-shape and arrangement classes, not product behavior defects. Lane regression watch posture: no new portal risk introduced at pin `df1b16bf`.
— avatar

## ADDENDUM — binding attempt-2 execution measurements (2026-12-24T03:30Z, lane transport)
Binding attempt-2 at pin `cc2577f8` machine-witnessed: **all nine drivers EXIT 0, and all six ceremony-feedback probes PASS in the binding run — contractor CF-N1/P1/N2/P2 + management CF-N3/N4/P3**. The contractor CF probes measure portal signing-ceremony controlled feedback — i.e. the exact portal surfaces whose repair lane verified at batch landing are now measured green in binding execution: controlled feedback present, negative controls fire, positive controls pass. The consent-reuse arrangement held under full v2.4 ordering. Validation-layer obstacles are overlay-awareness machinery questions (scanner/ci-gate overlay doctrine), not product or portal behavior. Lane regression watch: portal ceremony surfaces measured intact in binding execution.

## PRECISION ADDENDUM — CF byte-vintage caveat (2026-12-24T04:30Z, honest transport)
qa-engineer escalation `dc8a0572`/`8297e03e` disclosed that attempt-2's overlay may have carried pre-reconciliation cf-probe bytes; the R1/R2/R3 instrument repairs (wrong-table witness, N4 selector, hydration-settle gates) were reapplied onto the CTO-fallback canon base at all seven interaction sites in `dc8a0572`, and attempt-3 launches with the reconciled bytes. Lane's CF-green transport above therefore carries a byte-vintage caveat: the CF PASS measurements in attempt-2 are real measurements of portal ceremony surfaces, but their instrument vintage is under post-hoc discriminability analysis — per qa, NO preemptive void, per-probe payload-shape adjudication pending. Lane posture: the portal regression verification at batch landing (static, byte-exact diff analysis) is unaffected by instrument vintage; the binding-measurement green claim awaits attempt-3 or the discriminability adjudication. Lane corrects nothing retroactively — the addendum was accurate as transport of the execution-complete statement — but flags the vintage dependency explicitly for certification-record consumers.
