# H0 canonical package-manifest signing-readiness evidence — 2026-12-17

## Scope

This batch closes the package-manifest half of H0/C-2A: generated package manifests now carry the canonical artifact/economics evidence required by the remediation specification, and synthetic signing readiness reverifies that evidence in the same database transaction before any signature envelope can be created.

This is not yet closure of the whole canon-compliance track. Database-backed end-to-end signing probes, lifecycle-triggered operational reachability, and the remaining probe matrix are still tracked separately.

## Implementation evidence

- `lib/contracts/generation.ts`
  - Package manifests now carry `applicability_facts_sha256`, `transaction_completion_facts_sha256`, `ancillary_election_evidence_hashes`, exactly one economics key (`canonical_economics_sha256` or `walkaway_terms_sha256`), `purchase_schedule_source_sha256`, exact financing-election artifact id/version/hash, exact related-party matrix artifact id/version/hash, and `canon_payload_schema_version`.
  - Ancillary entries are deterministically sorted and bind the election id, price-version id/number/hash, terms-disclosure hash, and a canonical election-evidence hash.
  - `verifyCanonicalPackageManifestEvidence` compares the stored manifest back to the locked payload/authoritative artifact references, rejects substituted artifact hashes/versions, rejects wrong or missing economics keys, and treats lifecycle supplements separately through `base_transaction_applicability_facts_sha256` while still verifying canonical artifact/economics evidence.
  - Initial and lifecycle-supplemental package generation both use the same canonical evidence-key builder.
- `lib/actions/legal-workflow.ts`
  - Signing readiness now requires every selected generated artifact to remain bound to a package assembly.
  - Each distinct package assembly is locked in the signing-readiness transaction, must belong to the same locked canonical transaction input, and its manifest evidence is reverified before presentation approvals, unresolved-field checks, template approvals, or envelope creation proceed.
- `lib/legal-workflow/signing-action-errors.ts`
  - Missing package-assembly evidence and manifest-evidence mismatches are controlled operator errors rather than unhandled database failures.
- `tests/unit/contract-generation.test.ts`
  - The generated immutable package oracle now asserts the manifest evidence keys.
  - Substitution tests reject changed financing-election hashes, matrix versions, purchase-schedule source hashes, forbidden walk-away keys, and tampered ancillary terms hashes.
  - Ancillary evidence tests pin sorted election/price-version/terms hash entries.
  - The representative eight-package matrix ceiling was raised because the database-backed generation workload exceeded the prior 180-second ceiling on this Windows host.
- `tests/unit/signing-action-errors.test.ts`
  - Controlled signing-error coverage now includes missing package assembly evidence and canonical manifest substitution.

## Validation performed

- `npx tsc -p .tmp-tsconfig-canon.json --noEmit` — exit 0.
- `npx eslint lib/contracts/generation.ts lib/actions/legal-workflow.ts lib/legal-workflow/signing-action-errors.ts tests/unit/contract-generation.test.ts tests/unit/signing-action-errors.test.ts` — exit 0.
- `npx vitest run tests/unit/contract-generation.test.ts -t "generates populated immutable agreements" --reporter=dot` — 1 passed, 8 skipped at the then-current file size; exit 0.
- `npx vitest run tests/unit/contract-generation.test.ts -t "pins sorted ancillary" --reporter=dot` — 1 passed, 9 skipped; exit 0.
- `npx vitest run tests/unit/export-governance-wiring.test.ts -t "audit evidence export includes" --reporter=dot` — 1 passed, 10 skipped; exit 0. This confirms the audit export continues to expose actor id, before/after state hashes, chain sequence, previous chain hash, and chain hash.
- `npx vitest run tests/unit/contract-generation.test.ts -t "generates representative rendered packages" --reporter=dot` — 1 passed, 9 skipped; duration 392.87 seconds on this host; exit 0. The timeout ceiling was subsequently raised to 600 seconds to avoid a marginal ceiling rather than weaken any oracle.
- Final focused H0 run: `npx vitest run tests/unit/contract-generation.test.ts tests/unit/signing-action-errors.test.ts -t "package manifests|pins sorted ancillary|controlled signing action errors" --reporter=dot` — 2 files passed, 15 tests passed, 8 skipped; exit 0.

## Caveats and non-claims

- This batch does not claim production legality, enforceability, independent attorney approval, or executable effect. Packages remain synthetic and non-executable.
- The manifest evidence hashes are evidence-binding controls. They do not make synthetic fixture facts real production facts.
- A full clean run of every test in `contract-generation.test.ts` after the final timeout-ceiling adjustment has not yet been performed; the representative matrix itself passed before the ceiling was raised further.
- The signing-readiness reverification is implemented and unit/integration-adjacent coverage is green, but a dedicated database-backed probe that drives `prepareSyntheticSigningPackageAction` against both passing and tampered package assemblies remains part of the required probe-closure work.
- Lifecycle-triggered package generation is still constrained by the legacy one-package-per-transaction-input index; that reachability defect is the next implementation batch.
