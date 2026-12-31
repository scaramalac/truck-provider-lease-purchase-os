# Security Reviewer — PR205 Post-Merge Verification: Refusal-Narration Legibility (2026-12-30)

**Verdict: VERIFIED — merged bytes implement the channel-stratification classification exactly; oracle-opacity at authorization boundaries preserved byte-necessarily. The first post-merge security verification of the resumed merge train.**

## Context

PR205 (refusal-narration fallback floor + wave-2(a)(b) keyed copy) merged ~19:35 PT on the merge-gate classification drawn from this lane's published framework (`silent-refusal-security-calibration-2026-12-29.md` + channel-stratification amendment). Post-merge verification is the lane's standing obligation on repairs merged on its own doctrine — the verification closure loop.

## Security-dimension byte verification of merged bytes

**1. The fallback is oracle-safe by construction** (`lib/refusal-narration.ts`):
- `REFUSAL_FALLBACK_COPY = 'The action was refused by a control. Nothing was written.'` — occurrence-honest, detail-free. An adversary probing authorization boundaries learns THAT a control refused, never WHICH control or why — no enumeration surface. The header comment carries the doctrine explicitly: "Keys adjacent to authorization boundaries intentionally receive ONLY this fallback (oracle-opacity is correct there by design)"
- **Generative keys resolve to fallback byte-necessarily**: novel/unanticipated refusal keys (`invalid-${key}` templates, future keys) cannot leak — the default resolution path is opaque. Secure-by-default rather than secure-by-enumeration — the correct direction for a system that will accrete keys

**2. Surface-map census — zero authorization-adjacent keyed copy**: scanned all 8 touched surfaces (settlements, escrow-reserves, lease-agreements, legal-documents, integrations, compliance, ownership-progress, portal/performance) for keys matching forbidden/unauthorized/permission-denied/not-authorized/role-required patterns carrying keyed copy: **zero hits**. Keyed copy attaches only to validation/operator keys (duplicate-freight, compensation-snapshot-divergence, deduction-basis-required...) — the operator-safe tranche exactly as classified

**3. Copy-text spot check**: keyed copy narrates validation substance ("compensation snapshot diverged...", "duplicate freight...") — operator-actionable detail about the operator's own input, never authorization internals. Correct content stratification, not just correct key stratification

**4. Dedicated-interface keys don't double-render**: step-up keys resolve null through both resolution paths (the interface itself is the narration) — no contradictory dual rendering. `step-up-enrollment-missing` correctly outside the dedicated set: it narrates the operator's own account state (enrollment needed), not boundary intelligence — operator-safe classification correct

## Program significance

The repair implements the doctrine that governed its merge — the doctrine-to-mechanism arc closing through the platform plane for the first time in the resumed merge train. This verification was fast precisely because the classification framework pre-positioned the verdict structure: classification → implementation → verification, each stage byte-cited. Zero registrations; the narration floor strengthens the operator plane without weakening any control.

## Standing verification posture

PR208 (retargeted, CI rerunning) and PR209 (stacked) carry the cascade; atoms remain armed for their content. PR211 independent.
