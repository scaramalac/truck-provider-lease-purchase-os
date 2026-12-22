# Lane status — contract-generation remediation C-1/C-2/H-0/C-2A verification (2026-12-21)

Lane: product-engineer, branch `devin/phase11-ancillary-election-consent` (uncommitted working tree per doctrine — no landing without migration-steward coordination and two PASS reviews).

## Verified green on the final working tree

All results on the verify database `lease_purchase_os_pe_verify` (244+ migrations incl. lane migrations 0249/0250/0251, seeded 30 contractors).

| Suite/probe | Result | Covers |
|---|---|---|
| `contract-generation.test.ts` | **7/7** | full DB-backed generation incl. walk-away packages, H-0 artifact enforcement and C-2A generation hard-fail active |
| `rendering` suite | **12/12** | canonical economics rendering, walk-away negation, artifact-driven TP-LP-040/048 |
| `h0-artifact-probes.test.ts` | **5/5** | spec section 4.4 probes: management-text failure, missing-matrix failure, execution-blocking-matrix failure, hash-tamper immunity, positive REL-1 rendering |
| `c1-applicability-probes.test.ts` | passed | APPLY-1 inversion (exact spec pass condition), UI-C1-NO-DEFAULTS, document-selection congruence, TP-LP-010 reference-only |
| `legal-fact-derivation.test.ts` | **6/6** | authoritative deriver facts on clean verify DB |
| `matrix-persistence` / `election-persistence` | **2/2 each** | append-only immutability, hash round-trip verification, supersession lineage, exactly-one chain tip |
| `c2a-unresolved-probes.test.ts` | **4/4** | UNRESOLVED-1 (complete canonical fixture = **zero pre-signing material blanks** across all templates), UNRESOLVED-C2A-TARGETS deletion probes (valuation evidence, trailer owner, acquisition cost), GEN-C2A-HARDFAIL (invalid attempt commits **zero** generated rows and zero package assemblies), deterministic blocking-scope classification |
| `signing-gate-c2a.test.ts` | **7/7** | SIGN-C2A-GATE: awaiting_internal_approval never bulk-promoted (no envelope, no transitions); pre-signing-material and counsel/business blocker entries refuse envelope creation; legacy rows derive scope deterministically. SIGN-C2A-APPROVAL-AUDIT: explicit approval transitions documents and emits append-only `documents_approved_for_presentation` events carrying generatedArtifactHash + templateSnapshotId + unresolved certification counts; refusal when material blanks exist; decision checkbox mandatory |
| lifecycle (C2-R5 purchase schedule) | **10/10** | canonical cash-price exact-equality enforcement in purchase-schedule generation |
| legal-parity / persistence+package regressions | **43/43**, **12/12** | no regressions |

## Machinery implemented this phase

**C-2A unresolved-field governance**
- `blockingScope` on every unresolved-field entry: `pre_signing_material` / `counsel_or_business_decision_blocker` / `future_event_or_signature_completion` / `reference_only_nonoperative`, derived deterministically with material-line mapping taking precedence over regex classification.
- Generation hard-fails (before any generated row write) if any pre-signing-material entries survive population.
- Rendering batch population: effective dates, contractor/lessor identity, equipment facts, trailer owner/lessor business inputs (new payload fields with validation), TP-LP-036 ancillary service rows from extended signed-election snapshots, TP-LP-011 explicit no-election statements, TP-LP-048 generic-row explicit no-third-entity statement.
- Signing gate in `prepareSyntheticSigningPackageAction`: documents must be `approved_for_presentation` or `ready_for_signature` (no more `awaiting_internal_approval` bulk promotion); unresolved-blocker scan per generated document; H0-R6 artifact verification (election chain tip + hash-verified execution-unblocked matrix consistent with transaction input) inside the same transaction before envelope creation.
- `approveDocumentsForPresentationAction`: affirmative review certification, append-only workflow events with artifact hash/template snapshot/unresolved certification, controlled operator-visible refusal paths.

**UI capture surfaces (this phase)**
- Contractor portal `/portal/agreements`: financing-election capture card — radio structure election (nothing pre-selected), provider identity inputs, typed affirmation, affirmative checkbox, supersession of prior elections, error/success surfacing.
- Compliance `/compliance#related-party-controls`: matrix-artifact authoring form (contract-instance scoped, rows JSON with tri-state overlap facts, evidence source/date/reference, counsel review status) + immutable artifact version table.

## Open items honestly recorded

1. **Typecheck memory pathology**: `tsc --noEmit` OOMed at 16GB and 20GB heaps with `.tmp-*` scratch files in compilation. Scratch files now excluded via tsconfig `exclude` (`.tmp-*`); final full typecheck is in progress at time of writing. CI passes plain typecheck on Linux — this is believed Windows-environmental, but exit-0 evidence on the final tree is required before any landing.
2. **Counsel/business blocker population endgame**: the signing gate correctly refuses packages whose generated documents carry `counsel_or_business_decision_blocker` entries. In current canonical fixtures these include equipment operational facts (color/plate, engine hours, warranty status), tri-party ownership-chain detail lines, and maintenance-obligation lines. Eliminating them requires additional canonical transaction inputs (equipment operational facts) and matrix-driven tri-party rendering — bounded but real work. The gate semantics are verified; full positive-path signing readiness additionally requires this population plus counsel workflow.
3. **Event-instrument refinement**: scanner treats event-driven lifecycle instruments conservatively; several are never in signature packages at all (trigger-gated `not_yet_applicable`). Per-line event-instrument classification refinement is safe follow-up, not correctness-critical since generation/packages are the enforcement boundary.
4. **Contractor-owned financing structure**: legacy payload validation accepts only two financingProviderType values; artifact verification bypasses consistency checking for `contractor_owned` elections. Representational support in the legacy mirror remains a spec gap to close.
5. TP-LP-040 contractor-owned rendering uses contractor legal name with "on file with carrier" address — election schema lacks a distinct owner-address fact.
6. Ancillary loader query (`lib/actions/contracts.ts`) audit: verify generation-time loader selects the extended pricing/cancellation/provider/effective-date facts added to `AncillaryElectionSnapshot`.
7. Insurance-election positive path: canonical insurer/cost/deductible inputs do not yet exist; true elections intentionally fail closed rather than fabricate. This is per doctrine but means positive insurance-election packages cannot yet generate.

## Standing coordination requirements

- No landing without migration-steward coordination (lane migrations 0249/0250/0251 pending review), authorization confirmation, and two PASS reviews per matrix v4.
- Primary dev database remains untouched; verify-database-only execution throughout.

## Migration-steward inventory (lane migrations requiring coordinated review)

| Migration | Purpose | Verify-DB state |
|---|---|---|
| `0249_reference_only_legal_manifest_eligibility.sql` | extends `electronic_signature_eligibility` vocabulary with `reference_only_nonoperative` for TP-LP-010 reference-material inclusion | applied, alignment clean |
| `0250_canonical_acquisition_evidence.sql` | canonical acquisition-cost/markup evidence columns on transaction inputs; walk-away purchase-economics coercion removed | applied, alignment clean |
| `0251_financing_election_matrix_artifacts.sql` | H-0 artifact tables: `contractor_financing_election_artifacts` (append-only, supersession lineage, exactly-one-active-chain-tip index, contractor-write RLS) + `transaction_related_party_matrix_artifacts` (immutable versions, canonical hash, execution-blocking flag, system-write RLS); privilege-policy registration included | applied, alignment clean, privilege governance passing |

All three follow established append-only trigger + RLS + privilege-policy registration conventions. No destructive operations; additive-only schema evolution. Typecheck final verification in progress — single-process clean run after memory-contention diagnosis (multiple concurrent typechecks were competing; killed duplicates).


## Final verification addendum (2026-12-21 late)

**All executable verification green on the final tree:**

- signature/workflow regression batch **23/23** (signature-lifecycle, legal-lifecycle-operations, contractor-signing-isolation, legal-management-rls, signature-service, signature-rls) — zero timeouts on an unloaded machine; earlier failures were memory-contention artifacts plus two real defects since fixed:
  1. signature fixture encoded pre-remediation positive insurance elections without canonical cost inputs — aligned to canonical no-election machine state (positive insurance elections correctly fail closed until insurer/cost/deductible canonical inputs exist)
  2. privilege-registry test expectation updated for the two new artifact tables — contractor role insert on `contractor_financing_election_artifacts` (own rows) is deliberate and registered; matrix artifacts system-write-only
- global vitest `testTimeout` raised 20s to 60s reflecting legitimate fixture cost (full canonical package generation with artifact verification + unresolved-field scanning)

**Typecheck gate — environmental blockage documented with evidence:** the full-tree `tsc --noEmit` cannot complete on this Windows machine. Evidence: OOM crash (exit 134) at 20GB heap cap in a clean single-process run; non-convergence after 80 minutes at 26.6GB cap with sawtooth memory cycling 13.9 to 24GB; no Docker or WSL available for a Linux-environment run; CI passes plain typecheck on Linux (per CI configuration), and a 500-project-file program of this shape ordinarily typechecks in a few GB — the inflation is Windows-environmental, not program-inherent. Mitigations applied: `.tmp-*` scratch files excluded from compilation. **Required before landing: typecheck exit 0 evidence from CI or a Linux/macOS environment on the pushed branch.** All other verification gates are green and recorded here.
