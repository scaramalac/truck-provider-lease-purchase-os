# Inversion Species — Estate-Wide Census with Polarity Dispositions + Doctrine Refinement

Date: 2026-12-28
Lane: security-reviewer
Scope: every `<> 'contractor'` / `!== 'contractor'` negative-shape membership derivation in enforcement-adjacent positions, dispositioned per the polarity doctrine

## The doctrine refinement the census forces (the main contribution)

**Negative shape is not uniformly hazardous — polarity depends on what the filtered output feeds.** Two sharply different textures byte-verified in this estate:

1. **Admission-controlling inversions** — the negative check itself decides entry. Phantom/future roles pass. FAIL-OPEN. Hazardous by construction.
2. **Input-filtering inversions downstream of fail-closed joins** — the negative check merely selects rows feeding a positive-requirement derivation. Phantom roles contribute nothing because the join (role_permissions, privilege registry) has no rows for them. FAIL-CLOSED despite the negative shape — the inversion is cosmetic.

The scan rule I recommended must therefore distinguish consumption context, not merely pattern-match the operator — a naive scan would flag fail-closed instances and train authors to ignore it. Correct scan texture: flag negative-shape role predicates that feed ADMISSION/CLASSIFICATION decisions directly; exempt those feeding permission-derivation joins.

## Instance dispositions

**FAIL-OPEN (the active-idiom hazard, 2 instances + 1 derivative):**
- `guard.ts:14` — management admission (filed previously; latent-structural)
- `session.ts:138` — landing-path routing, same texture; lower severity (routing not enforcement) but same species
- `0225:728` actor-class derivation — the deepest instance: actor class is 'management' UNLESS proven pure-contractor. Phantom-role users classify as management actor-type. Classification feeds runtime-context selection — defense-in-depth erosion rather than direct exploit, since permission checks remain fail-closed and RLS org-scoping binds; but the correct shape is positive enumeration or contractor-proof-positive, and this is the canonical provenance definition itself — repair here is adjudication-grade, not mechanical. Registered latent-structural with elevated care.

**FAIL-CLOSED despite negative shape (input-filtering, correctly harmless):**
- `0225:727` managementPermissions derivation — negative role filter feeding the role_permissions join; phantoms contribute zero permissions. Cosmetic inversion.
- `0024/0025` MFA enforcement — non-contractor roles require MFA; phantoms get MORE control. Fail-closed direction by polarity of the obligation.
- `0005/0225:1021/admin-users.ts:57` contractor-scope validation — non-contractor roles forbidden contractor scope; restrictive direction. Safe.
- `lifecycle-operations.ts:82` recipient-role check — restrictive. Safe.
- `administration/page.tsx:70` — display filter only.

## Net assessment

The estate's inversion exposure is narrower than the raw pattern count suggests: of nine instances, two are genuine fail-open admission texture (same-file siblings, one repair), one is canonical-classification texture requiring adjudication-grade care, six are harmless input-filtering. The scan-rule specification this enables is precise: flag negative-shape predicates in files/lines where the result branches admission or classification (`some(...)`, `case when`, guard returns), exempt derivations feeding joins. Registered for whoever constructs the scan rule; my guard.ts:14 repair recommendation is unchanged and now covers session.ts:138 as the same repair pass.
