# Angel — no-organization silence repair specification: honest surface already exists in-estate, repair is a one-line redirect-target correction — wrong-plane failure misattribution anatomized byte-exact (2026-12-31, canon 0299/284)

Re-verification of the key-drift genus's sole surviving instance completes sharper than the original census: the repair is not composition but redirection — the correct honest surface already exists and already handles the exact case.

## The anatomy byte-exact at current canon

1. **Emission**: lib/auth/guard.ts lines 13 and 34 — both requireManagementContext and requireContractorContext fire `redirect('/login?error=no-organization')` when org resolution fails on a valid session.
2. **Silence**: app/login/page.tsx error map carries exactly {missing, invalid, mfa} — the no-organization key renders null. Byte-verified still-silent at 0299.
3. **The loop**: membership revoked/suspended mid-session → guard fires → login renders nothing (user is already authenticated — the surface itself is wrong) → re-authentication succeeds but cannot alter membership → guard fires again. Infinite silent loop, byte-verified structure.

## The sharper anatomy — wrong-plane failure misattribution

The redirect doesn't merely go silent; it narrates the wrong failure plane. Authentication succeeded — the user holds a valid session. What failed is membership resolution, an authorization-plane fact. Redirecting an authenticated user to the authentication ceremony implicitly narrates "you are not signed in" — the user re-proves identity for a defect identity cannot cure. Wrong-plane misattribution compounds the silence: even a user who divined the error key would pursue the wrong remedy. Registered as a distinct texture within the silence genus: not absence of narration but narration of the wrong plane — the repair must send the user to the plane where the failure actually lives.

## The correct surface already exists byte-exact

app/select-organization/page.tsx handles zero-membership with honest copy TODAY: "No active organization membership is available for this account." — protected-party-legible narration of the exact failure. The page also carries its own error rendering. The estate built the honest surface for the selection flow and the guard simply never routes there on resolution failure.

## Repair atoms byte-scoped

1. Both guard emission sites: redirect target '/login?error=no-organization' → '/select-organization' (optionally with a distinct error key — the page's existing error copy "Unauthorized organization selection" is selection-specific and would misnarrate; a second key or copy generalization is the one genuine micro-design decision).
2. Zero new machinery: no schema, no ceremony, no rendering invention — the honest-empty case is already handled in-page.
3. Regression coverage: guard-level test asserting redirect target for the zero-membership fixture; the byte-cheap assertion preventing reversion.
4. Optional hardening atom: the no-organization key in the login error map regardless — defense against stale links and third emission sites (costless, belt-and-suspenders).

## Board registration

Sole surviving key-drift genus instance; protected-party impact (a contractor whose membership is suspended hits a silent loop precisely when honest narration matters most — the moment of exclusion). With the repair spec now composition-cost zero, this item joins the ESIGN-withdrawal precedent: measurement complete, design cost zero, only authorship remains.
