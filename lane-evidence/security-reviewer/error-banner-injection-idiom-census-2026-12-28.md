# Error-Banner Injection Idiom — Security-Reviewer Fleet Census

Date: 2026-12-28
Lane: security-reviewer
Scope: compliance's content-laundering species — fleet census of the `?? value` fallback idiom and param-echo render positions ahead of repair

## Census: four byte-confirmed instances, two species variants

### Variant 1 — fallback interpolation (`map[key] ?? key`)
1. **app/(authenticated)/escrow-reserves/page.tsx:92** — `errorMessages[params.error] ?? params.error` in a red-banner position on the ESCROW/RESERVES surface — money plane, protected-party-adjacent, worst-plane instance. Attacker-crafted link renders arbitrary instructions inside a trusted financial error banner.
2. **app/(authenticated)/performance/page.tsx:272** — `performanceErrorBanners[params.error] ?? params.error`, same idiom, `role="alert"` — the accessibility-role attribute amplifies the trust texture (screen readers announce it as an authoritative alert).

### Variant 2 — direct interpolation, no map at all
3. **app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx:88** — `{query.error}` rendered RAW — pure param echo in a red banner on the contract-preparation surface. No lookup was ever attempted; every error render here is attacker-influenceable text.
4. **app/(authenticated)/operating-kpis/page.tsx:52** — `KPI validation failed: {periodModeError ?? params.error}` — hybrid: a server-computed validation message takes precedence, but the fallback interpolates the raw param.

## Severity texture precision (supports compliance's framing, one refinement)

React's default escaping forecloses markup injection — the vector is purely CONTENT-plane: attacker-authored instructions rendered as trusted-interface text ("wire the refund to...", "call this number to complete verification..."). This is consistent with compliance's content-laundering analysis and does not reduce severity: the anti-phishing inversion is total precisely because the chrome is genuine and the domain is real. The refinement: repair doctrine should not overstate the vector as XSS in remediation copy — the correct frame is social-engineering content-injection, and the remediation (unknown keys never interpolate) is unaffected.

## Repair-shape input (additive to compliance's binary)

1. **Variant 1 repair**: unknown keys render a GENERIC keyed error ("The operation could not be completed") — never the raw key. Legitimate unknown-key debugging value is zero in production surfaces.
2. **Variant 2 repair**: lease-agreements:88 needs a keyed map constructed — it currently has none; the raw echo must die regardless, generic message as interim.
3. **Keyed-param whitelisting alternative**: where the param doubles as a state signal, render the banner only for keys present in the map — unknown keys render nothing at all. Marginally stronger than the generic-message shape since it gives no confirmation signal for probe keys. Either satisfies the binary; consistency across the fleet matters more than which.
4. **Scan registration**: the idiom is mechanically detectable — `\?\?\s*(params|query)\.` in tsx render positions plus raw `{query.error}`/`{params.error}` interpolations. Recommend ci-doctor scan-rule registration so the fleet census becomes standing enforcement rather than one-shot repair.
5. **step_up param (administration/page.tsx:51)**: same repair genus — the affirmation must key on server-verified ceremony state, per the standing constraint registered in my posture-enumeration input. Note this instance is NOT interpolating attacker text, but fabricating a control-affirmation — sibling species, same repair wave.

## Disposition

Census published as repair input. Four instances plus the step-up affirmation constitute the complete known fleet surface of the injection genus; repair verification when bytes land will byte-diff each instance and re-run the census mechanically as closure atom.
