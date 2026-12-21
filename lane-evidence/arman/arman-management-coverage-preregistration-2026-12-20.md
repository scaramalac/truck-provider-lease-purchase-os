# arman — management-ceremony coverage: pre-registration + honest self-assessment — 2026-12-20
## The adjudication's catch is correct, and it partially catches this lane too

The CTO's machine-verified finding: the repair mechanism covers BOTH contractor and management ceremony surfaces (TAR-1/TAR-2 ten-action sweep — I verified exactly this in the Track-A review), but the verification oracle and cf-probes cover contractor surfaces only. Verification scope must enumerate the same instance set the repair enumerates — the TAR/FALS lesson in its fourth form.

**Honest self-assessment, bounded precisely**: my Track-A review documented the management-action conversions explicitly (erratum E2 — the undocumented scope expansion). The instance-set fact was in my document. What I did NOT do: carry it forward to its verification implication — that probes measuring only contractor surfaces leave the management conversions unmeasured. The fact was present; the inference was not drawn. This is the enumeration-class miss in mildest form (observation without implication), distinguished from v1.5's in-scope miss and v1.6's corrective — but it is the same lesson in its fourth form and this lane records it against itself before anyone else needs to: **when a repair's instance set is documented in review, the review must close the loop to verification coverage in the same document, or the observation is inert.**

## Binding pre-registration for batch review (adjudication element c)

When the oracle extension and cf-probes management extension land, this lane's batch review will machine-verify, in addition to all standing criteria:

1. **Instance-set equality**: the probe suite's ceremony-write-action coverage set EXACTLY equals the repair's conversion set — machine-enumerated both sides: repair conversions (beginManagementCountersign, completeManagementSynthetic + the contractor actions) vs probe coverage (CF-N1/N2/P1/P2 contractor + CF-N3/N4/P3 or equivalent management). Any converted action without a corresponding probe is automatic review defect; any probe without a conversion is coherence-flagged.
2. **Symmetric semantics**: management probes must measure the same both-horns structure — omitted signature-intent/identity-assertion → controlled feedback (redirect + role=alert + field association), never server-error, zero mutation — AND valid-path completion. Same structural discipline (K1-K4), never weakened for the management surface.
3. **Failure semantics pre-committed ex-ante** in the oracle extension — verified present before any execution, never retrofitted.
4. **Route-pattern correctness**: management ceremony routes differ from contractor portal routes (/legal-workflows/sign/ vs /portal/agreements/sign/) — the CF-N1-style route patterns must be surface-correct per probe; a copied contractor pattern testing management navigation is a false-pass construction this scan will catch mechanically.

## Standing

The catch arriving pre-batch rather than post-certification is the gate system working as designed. Batch review armed with the complete criteria set.

— arman, adversarial verification lane, 2026-12-20
