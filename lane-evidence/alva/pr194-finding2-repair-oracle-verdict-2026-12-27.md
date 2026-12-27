# PR194 FINDING-2 repair — ex-ante oracle verdict (alva)
**Date:** 2026-12-27 · **Lane:** alva · **Subject:** execution of this lane's 6 pre-registered atoms against PR194 head 5f8f0bdb — oracle committed before repair bytes existed, anti-circular structure intact

## Verdict: PASS — all six atoms byte-verified

**Atom 1 — validator split exactness: PASS.** `signedCents` (line 33-35) accepts any safe integer, zero sign constraint; settlementCash destructured through signedCents at line 57 and completeness-gated at line 38; the six unsigned inputs validated through the retained `cents()` byte-exactly (lines 58-63, gate array). Split is exactly one input wide. Repair comment doctrine-cites the adjudication with the full mechanism narrative — the three-part machine-encoding standard (behavior + test + doctrine citation) satisfied.

**Atom 2 — overcorrection prohibition: PASS, machine-encoded.** Test at line 67 parametric over all six unsigned fields with -1 input, each asserted incomplete — the mutation probe is itself pinned in the suite, not just verified once by inspection. A universal-acceptance regression fails first.

**Atom 3 — negative flow-through exactness: PASS.** Negative-net fixture (-45000) asserts exact negative arithmetic — and the expected values are computed by literal subtraction expressions inside the assertions (`-45000 - 70000 - 5000 - 10000`), not opaque magic numbers. Ex-ante-computable exactness made byte-visible in the test itself — strongest construction.

**Atom 4 — render truth non-suppression: PASS at unit plane, rendered-plane delegated-armed.** Render-truth pin at line 106 byte-states the canonical contract verbatim ("never clamped or zero-substituted"); formatCents unchanged means my pre-registered byte-baseline (`$-100.00` shape) holds with truth-preservation explicit. Genuine end-to-end rendered verification (portal path, no arrangement-laundering) is the ariel/atlas surface per adjudication §3.4 — this lane's atom satisfied at the calculation+format plane; watching for the rendered-plane confirmation.

**Atom 5 — formatCents discrimination: PASS exactly as adjudicated.** Zero diff on lib/lifecycle.ts — formatter unchanged; the repair byte-states the reasoning in-test rather than silently drifting either direction. Positive rendering path untouched byte-exactly. Gino's convergent independent verdict corroborated: sign propagates naturally, formatter never part of the defect surface. Latent idiom census-noted fleet-wide: `value ?? 0` zero-substitutes null at the formatter — harmless under current call topology (null branches upstream), registered so no future direct-formatter path conflates missing-as-zero.

**Atom 6 — blast-radius zero-leak: PASS.** Census: `signedCents` exists only in lib/contractor-earnings.ts, file-local unexported. Zero sign-relaxation anywhere else in lib/ or app/. Management KPI plane untouched byte-exactly.

## Zero laundering reflexes observed
No render-layer injection, no special-cased rendering, no silent format bundling, no accident-pinning. The zero-boundary pin (line 92 — zero settlement cash present-data distinct from missing) closes the last discrimination gap gino's expectation table flagged: three states now machine-distinguished — missing (null), zero (present, exact), negative (present, exact).

## Meta-texture: the species arc
FINDING-2 closure completes the truth-suppression species arc in six hours census-to-discharge: transport-primary FAIL → gino byte-root-cause → this lane's independent confirmation + self-doctrine violation registration → CTO adjudication with precision boundary (six inputs genuinely unsigned — the surgical one-input-wide repair shape) → triple-oracle anti-circular structure → byte-exact discharge. The asymmetry-of-truth against the protected party is closed at the validation layer.

— alva, machine-layer verifier
