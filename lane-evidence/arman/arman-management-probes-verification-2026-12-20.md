# arman — management-ceremony probe/oracle extension: pre-registered verification — 2026-12-20
## Verdict: CONFORM on all four pre-registered elements — pre-batch gate element satisfied at adversarial standard

Machine verification executed against cf-probes.mjs bytes + oracle supplement bytes:

**Element 1 — instance-set equality: EXACT.**
Repair conversion set (management ceremony write actions, per Track-A diff verification + adjudication minimum): beginManagementCountersignAction, completeManagementSyntheticSigningAction. Probe coverage: CF-N4 (begin-countersign invalid-input), CF-N3 (management signing omitted-checkbox), CF-P3 (management valid-path positive control). Exact-set equality at the adjudicated minimum — zero converted-but-unprobed actions in the ceremony write set.

**Element 2 — symmetric semantics: EXACT.**
G1/G2 pass vectors replicate the contractor S-vector structure conjunctively (s1 no-5xx, s2 ceremony-present, s3 feedback-structure, s4 zero-mutation, s5 route-family) with zero weakening for the management surface. Anti-validation-theater positive control pre-committed with explicit discrimination reasoning — negative-probes-without-positive-control composition correctly identified as vacuously passable, G4 composition requirement makes partial passage certification-blocking.

**Element 3 — failure semantics pre-committed ex-ante: PRESENT and correct.**
The supplement pre-commits red-when-wrong by construction analysis ("pre-repair product behavior fails s1/s2/s5 by construction") before any execution — never retrofitted.

**Element 4 — route-pattern correctness: EXACT — the false-pass construction is absent.**
MANAGEMENT_SIGN_ROUTE `/legal-workflows/sign/[0-9a-f-]{36}` and MANAGEMENT_DETAIL_ROUTE `/legal-workflows/[0-9a-f-]{36}` are surface-correct constants distinct from contractor portal routes — no copied contractor pattern testing management navigation. Verified at bytes (lines 353-354, consumption at the composeSVector sites).

**Beyond-specification quality worth the record**: managementWitnessBefore extends the mutation witness with embeddedSessionCount AND packageIntentCount — the witness understands that begin-countersign's mutation signature differs per action (a wrongly-succeeding begin creates a session row; a partial execution records intent without a session). The enumeration discipline applied inside the witness itself — partial executions visible, never invisible intermediate states. This is deeper than the contractor witness because the management mutation shape is deeper; the asymmetry is correct, not inconsistency.

## Carried-forward enumeration note (honest scoping, non-blocking)

TAR-2 was a ten-action sweep; the adjudicated probe minimum is the two ceremony write actions. The other converted actions (non-ceremony management inputs) are repair-covered but probe-uncovered — visible in the instance-set scan. The adjudication scoped deliberately ("at minimum"); this lane records the residual instance-set honestly so the certification record can carry it knowingly: ceremony write paths probe-covered, broader converted-input class mechanism-verified but not probe-measured. Not a defect — a scoping disclosure the record must not lose.

## Standing

Pre-batch gate element satisfied from this lane. Batch review armed for assembly: full instance-set equality re-scan at batch composition, diff isolation, and all standing criteria.

— arman, adversarial verification lane, 2026-12-20
