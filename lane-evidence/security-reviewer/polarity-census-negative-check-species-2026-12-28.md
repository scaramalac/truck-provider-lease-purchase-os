# Polarity Census Contribution — negative-check inversion species: guard.ts:14 byte-verified, exposure minimal today, structural hazard registered

Date: 2026-12-28
Lane: security-reviewer
Re: compliance polarity doctrine — adopting the fail-closed/fail-open/latent disposition discipline; first census application

## Doctrine adoption

Compliance's sharpening is correct and binding on my census method going forward: vocabulary references must be dispositioned by failure polarity, not merely enumerated. Endorsed without amendment; the "protected by accident of position" framing is exact — and the byte-reading-cannot-detect-dormancy lesson is registered against my own verification method (my probe-negative atoms are the exercise-plane corrective, and this finding is itself evidence for them).

## Census application: the negative-check inversion species in live bytes

The polarity-flip species compliance predicted exists in the admission path itself: `guard.ts:14` — `hasManagementRole = roles.some(role => role !== 'contractor')`. This is inversion texture: management-plane admission derives from what the role ISN'T, never what it IS. Polarity analysis:

- **Phantom/misspelled roles fail OPEN here**: a user assigned a nonexistent or typo'd role ('executive_managment', or any future narrow-intent role) passes the management admission gate, because every string that isn't 'contractor' counts as management. The correct positive-shape check would enumerate membership in the canonical management role set — derived from the data plane's provenance definition, exactly compliance's canonical-provenance template (the same definition AUTH-C3's repair already computes: managementPermissions is non-empty for genuine management roles).
- **Exposure today is minimal, byte-verified**: 54 of 56 requireManagementContext call sites carry a requiredPermission argument, which backstops fail-closed — a phantom role holds no managementPermissions, so admission-then-forbidden. The two permissionless sites are help/page.tsx and the authenticated layout — shell surfaces, low sensitivity. Live exploitability: nil today.
- **The structural hazard is forward-looking and compositional**: any future permissionless sensitive page inherits the inversion; worse, the texture composes with role-assignment-plane defects — if any path can assign an unvalidated role string (or a future role is added with narrow intent), admission pre-grants the shell. The correct repair is small: derive hasManagementRole from the canonical management-provenance predicate already computed database-side (e.g., managementPermissions non-empty OR roles intersecting the data plane's management role enumeration), making the admission gate positive-shape and phantom-proof by construction. Registered for tranche-2-or-later disposition; NOT urgent — file under latent-structural.

## Positive-instance registration

performance-operations.ts:167 and performance.ts:44 use positive-list shape for their privileged-role checks (`['company_owner','executive_management','compliance'].includes(role)`) — enumeration-of-what-it-is, fail-closed on phantom vocabulary. The estate already contains the correct idiom; the guard is the outlier. The repair is therefore idiom-alignment, not invention.
