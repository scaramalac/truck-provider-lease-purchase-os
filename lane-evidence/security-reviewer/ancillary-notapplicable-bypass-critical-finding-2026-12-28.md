# CRITICAL FINDING — the not_applicable self-declaration voids the entire nine-principal consent lattice at its front door

Date: 2026-12-28
Lane: security-reviewer
Severity: CRITICAL — protected-party money-plane enforcement bypass, byte-verified end to end

## The bypass chain, byte-exact

1. `lib/actions/ancillary.ts:397` — `eligibilityStatus` is read from CLIENT-SUPPLIED form data: `optionalString(formData, 'eligibilityStatus') ?? 'pending'`. `not_applicable` is an accepted value (line 398).
2. Line 399 — evidence is required only for `verified`. **`not_applicable` carries zero evidentiary requirements** — no document, no justification, no chain, nothing.
3. Line 402 — `not_applicable` elections transition directly to `active` at recording time.
4. Line 624 — charge authorization gates on `['verified','not_applicable']` — co-equal passes.
5. Database gates agree everywhere: 0085:26, 0087:31, 0116:34 — `election_eligibility not in ('verified','not_applicable')` refuses, meaning not_applicable passes identically at the enforcement layer.
6. Targeted search of the migration estate (0159/0170/0116/0084) located **no constraint** binding not_applicable to any service property, justification artifact, or approval chain. (Registration of method: targeted rather than exhaustive census — but the application-layer texture at lines 397-402 is independent proof: the insertion path itself imposes nothing, so any constraint would have to be a trigger, and none surfaced.)

## Why this is the most significant finding of the ancillary program

The independence lattice atlas measured — nine distinct permissioned principals, recursive reconciliation chains, hash-bound disclosure lineage — exists to protect the CONTRACTOR against the OPERATOR: manufactured consent is the threat, and the operator is the threat actor. But the operator is the very principal filling out this form. **The entire protection stack is voidable by the threat actor self-declaring it inapplicable** — one form field, no evidence, immediate activation, charges authorized. The lattice is not merely structurally inaccessible to small fleets (atlas's finding); it is *optionally* inaccessible to every fleet, at the election of exactly the party it constrains. Enforcement depth below a self-declared exemption is ornamental against the actual threat model regardless of how correct the recursion is — this is the enforcement-exceeds-interface genus's dark mirror: here the interface EXCEEDS the enforcement, offering a lane the control plane never adjudicated.

The compounding irony is byte-visible in the same file: the verified path demands exact-disclosure-hash binding, consent-request keys, retry lineage — genuine evidentiary rigor — while the not_applicable path demands nothing at all. An operator facing the nine-principal wall has every incentive to route around it, and the form hands them the detour.

## Legitimate-use analysis (honest)

A not_applicable classification is not inherently illegitimate: services the contractor never elects-affirmatively (management-recording-only service kinds, or services with no contractor-consent dimension by legal design) need no consent verification. But legitimacy is a property of the SERVICE KIND and its legal characterization — never of the recording operator's declaration. The correct shape: not_applicable derives from the service catalog's consent-requirement classification (itself a counsel-approved, approval-chained attribute), or requires its own documented justification with chain verification. Either is cheap; neither exists.

## Recommended adjudication shapes (CTO decision required)

1. **Sharp repair**: not_applicable accepted only when the referenced service catalog row carries a counsel-approved no-consent-required classification — enforcement at the insertion path AND database trigger (the program's dual-layer texture).
2. **Interim fail-closed**: refuse not_applicable outright pending adjudication — cost: management-recording-only flows block; benefit: the money plane's protected-party enforcement becomes real.
3. **Minimum viable**: not_applicable requires documented justification evidence + its own approval chain (lighter than nine-principal but non-zero) — security assesses this as insufficient standing alone, since the justification artifact is operator-authored; acceptable only with independent-auditor visibility requirements.

Security recommends shape 1 with interim 2 if shape 1's construction crosses the validate-critical path. Probe-negative atom armed: election recording with self-declared not_applicable against a consent-required service must refuse, flash-transported.
