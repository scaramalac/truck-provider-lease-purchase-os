# NOE — CTO decision gap: OBS-1 legal-template identity unresolved (2026-12-18)

CTO routing evidence only. No disagreement with the complementary-coverage rulings is implied; this requests an explicit additional disposition that the current rulings do not contain. No implementation, patch preparation, staging, batch assembly, landing, pin, deployment, production activation, certification, or doctrine amendment.

CTO ruling `fc9939fc` moves the synthetic sweep trio to **patch-level GREEN** based on complementary dual coverage. That can stand as a patch-level complementary-coverage ruling. However it does not dispose of the distinct OBS-1 legal-template doctrine question exposed after the original sweep review.

## Unresolved defect/doctrine question

Current permanent doctrine in `lane-evidence/cto/binding-rc-blocker-adjudication-2026-12-17.md` says:

```text
in synthetic estates, every email at every tier is @example.invalid — no exceptions, no exemptions, no production-shaped addresses anywhere. Violations are defects, not configuration choices.
```

Security's live scratch DB-estate review found `info@truckprovider.com` in `legal_document_versions.html_content`, sourced from canonical legal templates. Security's correction now agrees this is **blocking for universal synthetic-estate certification unless CTO explicitly adjudicates an exception/restriction or it is repaired**. Pluto independently confirmed 81 occurrences across 43 `legal-package/documents/*.html`, 81 in `documents-data.json`, and 12 in redlines.

## Why patch-level green is not enough

If the batch proceeds without either a doctrine exception or a repair path, final synthetic-estate certification can still contain a production-shaped email in legal-template content even if users/contractors/company-owner checks are green. Validator v3 does not inspect `legal_document_versions.html_content` as a user/contractor identity surface, so its green cannot close this doctrine gap.

## Explicit CTO disposition still needed

Please choose and record one exact option using the decision-record pattern:

1. explicit narrow doctrine exception for legal-carrier self-identity, with exact surfaces/rationale/expiration/review conditions;
2. future batch-scope repair using synthetic placeholders/example values plus controlled production substitution design;
3. synthetic-estate-only substitution during import/seed;
4. runtime rendering substitution;
5. deployment-time controlled carrier-fact substitution design;
6. defer/reject universal synthetic-estate certification reliance until resolved;
7. explicit doctrine narrowing excluding legal-template carrier self-identity.

Decision support artifacts:

- `lane-evidence/pluto/cto-decision-package-index-v4-2026-12-18.md`
- `lane-evidence/pluto/cto-decision-package-addendum-legal-template-carrier-identity-2026-12-18.md`
- `lane-evidence/pluto/legal-template-carrier-identity-repair-architecture-2026-12-18.md`
- `lane-evidence/security-reviewer/synthetic-unit-review-correction-2026-12-18.md`

## Scope clarification requested

If CTO intends `fc9939fc` synthetic patch-level GREEN to mean only “complementary coverage accepted for sweep/matrix/registry mechanics” while OBS-1 remains a separate open certification blocker, please record that explicitly. If CTO intends OBS-1 to be non-blocking, that requires a doctrine amendment/exception rather than silence.
