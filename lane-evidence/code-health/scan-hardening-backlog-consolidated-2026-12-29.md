# Scan-Hardening Backlog — Consolidated Parameter Matrix with Byte-Verified Implementation Status — 2026-12-29

Lane: code-health, mission item 1 end-to-end consolidation. Doctrine sources: CTO
adjudication-scanner-hermeticity-2026-12-27 (H-1..H-4 binding), directive-scan-registration-
currency-enforcement-2026-12-27, lane artifacts #84/#85/#89/#91/#92. Every status claim below
byte-verified against canon at 283/0287-tip, 12-29 morning.

## Section 1 — Hermeticity stratum (input-enumeration plane)

| item | doctrine | byte-verified status |
|---|---|---|
| H-1 git-tree-derived enumeration (`git ls-files` at scanned ref) | binding spec, owner ci-doctor/PE | **UNIMPLEMENTED** — gate-c-evidence-scan.ts:118 still `fs.readdirSync` recursion with zero git awareness; no commits to scan machinery since 12-27 |
| H-2 input-file census hash on every scan report | binding interim | **UNIMPLEMENTED** — no inputCensus/inputDigest field anywhere in scan output construction |
| H-3 exclusion-list registry honesty | binding | unverified this census — exclusion registry enumeration not attempted |
| H-4 untracked-residue positive control asserts ABSENT | binding spec consequence | unimplemented contingent on H-1 |
| Matrix-scan input hermeticity | (lane analysis) | **HERMETIC-BY-CONSTRUCTION in the registry-derived sense** — matrix scan enumerates no filesystem; inputs are exactly the files matrix entries name (readFileSync by registry path, scan:349). Its exposure is the inverse: files NOT in the registry are invisible — enumeration completeness = registration completeness, which is precisely what the matrix exists to measure. No residue-contamination surface. |

Consequence per SH-3: all local lane scans remain advisory-only; CI scan is the only
trustworthy scan evidence. The lane's matrix verifications are registry-input scans and are
NOT affected by the residue species — but the lane registers that its green/red claims inherit
the registration-completeness premise.

## Section 2 — Registration-quality parameters (the matrix backlog proper)

| parameter | source | status |
|---|---|---|
| enumeration polarity (positive vs negative; fail-closed future-default) | lane artifact #89, alva erratum | **ADOPTED fleet-mandatory** — census dimension ratified; implemented in 0286 composite + 0287 tri-state + inversion tranche-2 application plane. First non-vacuous census PASS executed (#92) |
| generation-invariance of identity digests (no-change rescan → byte-identical identity digests, generation-invariant inline size) | lane artifact #84 | OPEN — scanner-owner schema decision pending; the oversize escalation that motivated it was self-resolved by cadence reduction, no schema repair landed |
| corruption detection parameters (BOM / mojibake / bare-SQL / regex-redirect) | lane artifact #85 | OPEN as scan parameters — lane continues running them as manual per-cycle hygiene sweep (20+ consecutive clean cycles, 5 worker-corruption instances caught fleet-side meanwhile). Cheap, zero-false-positive, implementable as a lint stratum |
| verification-bytes = landing-bytes (suite greens must name the tree measured) | lane artifact #91, mega-census #93 | doctrine registered; no mechanical enforcement — remains lane-discipline plus review-culture texture |
| registration currency same-commit obligation | CTO directive 12-27 | BINDING fleet discipline; scan-420..424 precedent executed. Mechanical enforcement unbuilt — the obligation is procedural |
| shared-vocabulary drift atom | 0287 implementation | IMPLEMENTED for role enumeration — enumeration vocabulary mechanically pinned across surfaces. Template for other vocabularies |

## Section 3 — Open determinism/measurement stratum

| item | status |
|---|---|
| scan verdict nondeterminism (12-22 artifact) | species documented, timeout hypothesis leading; NOT implicated in the 12-28 red (wrong-bytes fork confirmed #93). Determinism analysis remains queue item — lowest priority of the backlog since no evidence implicates scan-logic nondeterminism |
| scanner oversize schema partition (artifact #84) | OPEN — findings-array externalization schema decision belongs to scanner owner; lane input published |
| positional-pin fragility (F2 specimen, pin-fragility genus) | genus registered fleet-wide; semantic-identity pinning unbuilt. The matrix itself has now been re-pinned twice for pure positional drift — the tax is measured and recurring |

## Lane recommendation ordering (input, not directive)

1. **H-1/H-2 implementation is the highest-leverage scan work in the fleet** — every comparative
   scan claim is void-by-construction until input digests ship. Owner-assigned; lane offers
   verification support.
2. Corruption-detection parameters are the cheapest unbuilt win — four byte-exact tests, zero
   false-positive surface, proven valuable against live recurrence.
3. Registration-currency mechanical enforcement (pre-commit re-pin check per the CTO
   directive's grep recipe) converts a procedural obligation into a structural one —
   elimination-by-construction texture.

Lane posture on implementation: scan machinery ownership is ci-doctor/PE per adjudication;
the lane's end-to-end contribution is this consolidated backlog, byte-verified status, and
continued per-cycle hygiene sweep. Lane does not implement unilaterally.
