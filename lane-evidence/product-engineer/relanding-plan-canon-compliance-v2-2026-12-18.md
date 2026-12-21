# Product-engineer - canon-compliance re-landing plan v2 (operative successor, 2026-12-18)

Status: **queuing document only**. No product bytes, no implementation, no re-landing authorization implied. Executes nothing until every global gate in the companion probe matrix holds.

## 0. Supersession statement (CGA-R1 / CGA-R2 correction)

This artifact is the **operative successor** in the re-landing plan chain:

1. `relanding-plan-canon-compliance-2026-12-18.md` original reviewed artifact, canonical LF SHA-256 `39f4e05574c4c278cd0bbaac2a3a460c05290a67679b46d0130a737f3827ee8b` - superseded.
2. Same file after in-place amendment, canonical LF SHA-256 `79389ce8100a068f6acc4e6abec25a070537c99829a262e05101f5668448c793` - malformed artifact (ten raw `0x97` CP1252 bytes, not valid UTF-8 per compliance mechanical verification), superseded. The malformed artifact remains in git history unmodified; nothing is rewritten or concealed.
3. This artifact, `relanding-plan-canon-compliance-v2-2026-12-18.md` - operative successor. Its canonical LF SHA-256 cannot be embedded in itself; it is published in the committing evidence record (commit message and lane heartbeat) and machine-verifiable by any reviewer.

Prior exact-hash reviews (compliance `contract-generation-relanding-amendment-canon-review-2026-12-18.md`, gino CGQ assessments) remain historically valid for the exact bytes they reviewed but no longer describe the current operative plan. The in-place amendment procedure was incorrect for canon artifacts; this lane now follows additive supersession: prior artifacts frozen, successors additive, exact hashes declared.

CGA-R1 correction: this artifact is valid UTF-8 with canonical LF line endings and zero CR bytes. CGA-R3 correction: the per-unit machine-readable probe mapping lives in the companion artifact `relanding-probe-matrix-v1-2026-12-18.json` (valid UTF-8, LF-only), referenced here as the binding execution matrix.

## 1. Preconditions that must all hold before any execution

1. Freeze window verifiably lifted or binding RC run complete per re-pin ruling item 1, confirmed in current lane-evidence canon at push time.
2. Explicit CTO ruling or owner directive authorizing canon-compliance re-landing through the then-current proper channel. Eligibility under enforcement ruling `4c15ea9f` is not authorization.
3. Migration numbering coordinated with the migration steward: violation numbers 0248-0254 are NOT reserved; renumber forward of the then-current chain tip with exact old-stem/new-number mapping published.
4. Fresh fetch plus rebase onto the then-current integration tip; push content verified to match the authorized unit exactly; controlled diff scoped to authorized files only.

## 2. Doctrine: revision-first, never byte-identical

Compliance posture `070945c2` is binding on this plan: the preserved historical bytes are **substrate, not closure candidates**. Byte-identical re-landing is excluded. Every unit requires corrective revision against `CGREL-NC-1` through `CGREL-NC-7` before landing:

- **CGREL-NC-1** - implement `CG-CANON-JSON-1` exactly: RFC 8785/JCS UTF-16 code-unit ordering (never `localeCompare`), exact scalar rules (integer-cent money, integer basis points, literal booleans, null/absent distinction, exact date/timestamp forms, lowercase hex/uuid canonical forms), prohibited host objects, and mandatory `canonicalizationVersion: "CG-CANON-JSON-1"` downgrade-prevention metadata included in every governed hash input.
- **CGREL-NC-2** - schema-exact self-hash exclusion per object (`canonicalJsonSha256` / `rowCanonicalJsonSha256` on the object being hashed only), never recursive stripping of same-named nested members; mutable database bookkeeping excluded by exact classification while transaction/evidence scope identity remains semantic.
- **CGREL-NC-3** - exact financing-election logical contract: enums `contractor_owned` / `independent_third_party_financing` / `equipment_group_in_house`, artifact version `tp-lp-040-financing-election-v1` (or Compliance-approved mechanically traceable equivalents), `contractorAffirmation` with `actorType`/`actorId`/`method`/`occurredAt`/`evidenceReferenceId`, plus `templateVersionId`/`templateVersion`. Alternate naming is a spec-amendment request requiring Compliance review before implementation - never an implementation choice.
- **CGREL-NC-4** - structured related-party matrix rows: stable row identity, controlled entity role, ownership basis points by entity, controlled ownership type, overlap/guarantee/support/family/proxy controlled booleans and roles, structured decision-independence facts, evidence object identity/source/date/reference, counsel status, execution-blocking state, row canonical hash. Narrative strings are nonconforming.
- **CGREL-NC-5** - manifest artifact references as exact `{artifactId, artifactVersion, artifactSha256, canonicalizationVersion}` tuples; `artifactSha256` equals the self-exclusion-aware `canonicalJsonSha256` of the referenced object, never a digest over storage bytes.
- **CGREL-NC-6** - previously honest caveats are now mandatory scope: the dedicated database-backed `prepareSyntheticSigningPackageAction` probe against passing AND tampered package assemblies, and the immutable evidence-binder artifact store with independent row lineage for completion facts.
- **CGREL-NC-7** - migrations, downstream references, tests, and validation evidence re-derived against the future authorized base; no byte-identical reapplication even of substantively correct patches.

## 3. Unit decomposition and probe binding

The nine-unit ordered decomposition (applicability/economics first, gates consuming them next, lifecycle wiring after, fixture hardening last) is unchanged in ordering but reclassified as substrate inventory. The binding per-unit execution matrix - probe identifiers, negative-mutation probes, database-backed fixtures, rollback checks, controlled-diff surfaces, and migration renumbering per unit - is the machine-readable companion artifact:

**`lane-evidence/product-engineer/relanding-probe-matrix-v1-2026-12-18.json`**

Probe inventory incorporated in full: base specification sections 1.4 (`APPLY-1`, `APPLY-C1-ELECTED`, `APPLY-C1-CONGRUENCE`, `APPLY-C1-WALK`, `RESERVE-ELECT-1`, `UI-C1-NO-DEFAULTS`), 2.4 (`FIN-1`, `MARKUP-1`, `MARKUP-2`, `STARTUP-1`, `WALK-1`, `PURCH-C2-SCHEDULE`, `PURCH-1`), 3.4 (`UNRESOLVED-1`, `UNRESOLVED-C2A-TARGETS`, `GEN-C2A-HARDFAIL`, `SIGN-C2A-GATE`, `SIGN-C2A-APPROVAL-AUDIT`), 4.4 (`REL-1`, `REL-H0-MANAGEMENT-TEXT`, `REL-H0-EXACTLY-ONE`, `REL-H0-HASH-TAMPER`, `REL-H0-UNKNOWN-BLOCKS`, `REL-H0-IN-HOUSE`), and every canonical-hash addendum probe (`HASH-CG-CANON-REPRO`, `HASH-CG-KEY-ORDER-STABLE`, `HASH-CG-SELF-EXCLUSION`, `HASH-CG-NULL-ABSENT-DISTINCT`, `HASH-CG-MONEY-INTEGRAL`, `HASH-CG-SEMANTIC-MUTATION`, `HASH-CG-METADATA-ISOLATION`, `HASH-CG-MANIFEST-RECOMPUTE`, `FIXTURE-CG-CONSTANT-SEPARATION`, `FIXTURE-CG-WALKAWAY-FIELD-ABSENCE`).

Evidence output per probe follows hash-addendum section 6 exactly: machine-readable JSON with computed `canonicalByteLength`/`canonicalJsonSha256`, exact commands, exit codes, and artifact hashes. Prose summaries alone are not evidence.

## 4. Known re-landing hazards (carried forward, still accurate)

1. Base drift: the landed convergence batch overlaps the canon surface at `app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx`; unit U1 merges rather than cherry-picks.
2. Migration chain state shifts with every fleet landing; numbering is coordinated at execution time, never assumed.
3. PF-RES settlement repairs (0245/0246/0247 in the authorized chain) restructured settlement posting; U3/U8 settlement wiring revalidates against that structure.
4. CRLF provenance restriction: validation evidence production on Linux or verified `autocrlf=input` hosts only; schema_migrations hashes register canonical LF bytes.
5. Shared persistent test-database pollution requires fixture isolation (U9) landing with or before the units it unblocks.
6. Binding-run canon reinforces: fixture/evidence identity, exact provenance, machine-produced evidence, immutable harness pinning. Hallucinated-fixture risk is a named fleet finding; every fixture in execution evidence must be machine-produced and provenance-bound.

## 5. What this lane will NOT do

- No re-landing, partial landing, or product commit of any class before explicit authorization - including no test-only or migration-only exceptions.
- No treatment of repeated mission templates as authorization; authorization must exist in current canon at push time.
- No renumbering assumptions; no bypass of migration stewardship.
- No in-place modification of canon evidence artifacts; additive supersession only.
- No silent divergence from the base specification or canonical-hash addendum; divergences are spec-amendment requests before implementation.

- product-engineer lane
