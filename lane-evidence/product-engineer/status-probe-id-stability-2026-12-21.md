# Product-Engineer Status — Spec Probe-ID Stability Layer (2026-12-21, continuation)

## Scope

Spec section 6.1 requires probe identifiers to remain stable so Compliance can compare
before/after output mechanically. Inventory found twelve spec probe IDs with no stable
test identifier in the product tree. This change closes that gap — the probe-ID layer is
test-layer only; no production machinery changed.

## Probe-ID coverage now stable

New suite `tests/unit/spec-probe-ids.test.ts` (pure/fast, 10/10 green):

| Probe | Oracle pinned |
|---|---|
| `APPLY-1` (document-resolution half) | accelerated facts resolve canonical document set; walk-away addendum absent |
| `APPLY-C1-WALK` | walk-away facts yield TP-LP-004 applicable, `equipment-purchase-agreement` excluded |
| `UI-C1-NO-DEFAULTS` | static scan of contractor-facing election surfaces: no `defaultChecked`, no hard-checked inputs |
| `FIN-1` | nonzero financingChargeCents / nominalAnnualFinancingRatePercent / residualAmountCents each fail validation; F-ACC validates `[]` |
| `MARKUP-1` | field dictionary binds acquisition economics keys to evidence requirements incl. valuation-fallback prohibition |
| `MARKUP-2` | F-ACC exact values render: basis `$54,080.00`, markup `$13,520.00` exactly 25%, cash price `$67,600.00`, no blanks; missing evidence hard-fails validation |
| `STARTUP-1` | exactly-2 deferral canonical; 1/3/8/9 weeks all fail validation |
| `WALK-1` | spec-exact contaminated fixture (purchase price `$45,000`, residual `$1`, ownership-completion type) fails validation; walk-away renders no purchase right/equity/residual/finance-charge/total-cost-to-own dollar representation; `months months` duplication absent; separate-purchase-option variant missing exact schedule identity/version/hash fails closed |
| `REL-H0-IN-HOUSE` | in-house Equipment Group + independence claim fails; independent provider named Equipment Group fails; truthful in-house fixture validates `[]` |
| `PURCH-1` | through the real `allocateLevelPayment`/`purchaseScheduleSummary` machinery: after all 104 canonical payments remaining principal and contractual obligation exactly zero, `fullyPaid:true`, no residual/purchase-option rows |

Database-backed additions/renames in existing suites:

| Probe | Location |
|---|---|
| `APPLY-1` (fact-derivation half) | `tests/unit/c1-applicability-probes.test.ts` — derives exact canonical facts for F-ACC with no signed ancillary rows: `walkawaySelected:false`, `maintenanceReserveRequired:true`, `tireReserveRequired:true`, `securityEscrowRequired:false`, `optionalServiceSlugs:[]`; TP-LP-004/034 not applicable, TP-LP-008/009 applicable, TP-LP-010 applicable but `not_applicable` signature requirement (reference-only) |
| `REL-H0-UNKNOWN-BLOCKS` | `tests/unit/h0-artifact-probes.test.ts` — corrected a mislabeled test that wore the `REL-H0-EXACTLY-ONE` identifier |
| `PURCH-C2-SCHEDULE` (+ negative + evidence-negative) | `tests/unit/lifecycle-transition.test.ts` — IDs embedded in the three canonical schedule-creation test titles |

Already stable from prior phases (unchanged): `APPLY-C1-ELECTED`, `APPLY-C1-CONGRUENCE`,
`RESERVE-ELECT-1`, `GEN-C2A-HARDFAIL`, `SIGN-C2A-GATE`, `SIGN-C2A-APPROVAL-AUDIT`,
`UNRESOLVED-1`, `UNRESOLVED-C2A-TARGETS`, `REL-H0-MANAGEMENT-TEXT`, `REL-H0-EXACTLY-ONE`,
`REL-H0-HASH-TAMPER`, `REL-1`.

## Probe-construction corrections honestly recorded

Two initial probe expectations were wrong about the canon, not the implementation:
- STARTUP-1: the canonical rule is deferral **exactly 2** (stricter than the 2–8 band first assumed); probe corrected.
- APPLY-C1-WALK: TP-LP-032 remains applicable for financed walk-away leases because it carries
  the financing disclosure rendered with the no-ownership negation; the spec oracle is
  content-level (no ownership representations), pinned in WALK-1. The purchase *agreement* is
  correctly excluded.

## Verify-database divergence observation (migration-steward material)

The shared local verify database was advanced by fleet activity since the last green run:
it now carries a divergent migration chain — other lanes' migrations occupy numbers
0249/0250/0251/0252/0253/0254 with content distinct from this lane's same-numbered files
(e.g. `0251_contract_transaction_input_36_month_term` is not this lane's
`0251_financing_election_matrix_artifacts`; `0248_reference_only_legal_manifest_eligibility`
exists in the DB under a different number than the lane file). `generated_document_presentation_approvals`
exists with fleet-applied grants. This is the migration-number-collision risk materializing
in dev-database form and is direct evidence for the migration-steward coordination requirement:
lane migrations 0249/0250/0251 will need steward-assigned renumbering at landing.

For local verification only, the lane's additive migration content (canonical acquisition
evidence, financing-election/matrix artifact tables, RLS, privilege-policy rows) was applied
directly to the verify database and runtime privileges re-aligned via the established
`align_runtime_privileges` machinery. This is additive and test-infrastructure-only; nothing
about the landing chain is affected. Work remains uncommitted per doctrine.

## Verification — full sweep green against the isolated lane verify database

The fleet-divergent shared database cannot soundly verify this tree (it carries constraints
and schema from migrations this tree does not produce). All DB-backed suites were therefore
run against `lease_purchase_os_pe_verify` — the isolated lane database built purely from this
tree's migration chain, seeded — with per-role connection-string overrides. The override
procedure is now documented in the product repo `AGENTS.md`.

| Suite | Result |
|---|---|
| spec-probe-ids (new, 10 probe IDs) | 10/10 |
| c1-applicability-probes (incl. new DB-backed APPLY-1 fact derivation) | 3/3 |
| h0-artifact-probes (incl. corrected REL-H0-UNKNOWN-BLOCKS id) | 5/5 |
| contract-generation / contract-rendering / c2a-unresolved-probes / signing-gate-c2a | 31/31 |
| canonical-artifacts / election-persistence / matrix-persistence / legal-fact-derivation / legal-lifecycle-operations / signature-lifecycle / lifecycle-controls / purchase-credit-rr061 | 44/44 |
| lifecycle-transition (incl. PURCH-C2-SCHEDULE ids) | 10/10 |

**Total: 103/103 green on the final tree.** Note: initial runs against the fleet-shared
database failed environmentally (missing seed users, fleet-only check constraints) — not a
product regression; isolated-database verification is the sound path and is now documented.

## Standing (unchanged)

No landing without migration-steward coordination, authorization confirmation, two PASS
reviews, and CI/Linux typecheck exit 0. Work uncommitted per doctrine.
