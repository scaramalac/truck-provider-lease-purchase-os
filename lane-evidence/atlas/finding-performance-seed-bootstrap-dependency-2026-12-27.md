# ATLAS — FINDING: performance intelligence plane has no genuine origination path — seed-bootstrap dependency (byte-verified)
date: 2026-12-27 | seat: atlas | severity: HIGH for production-provisioned environments (dormant in seeded lanes — masked) | status: registered, unadjudicated

## Finding
The performance intelligence plane cannot be originated through the genuine interface in any production-provisioned environment:

1. `insert into performance_scorecard_policies` exists ONLY in `scripts/performance-seed.ts:953` — byte-verified zero occurrences in lib/, app/, or db/migrations. No server action, no admin surface, no migration bootstrap creates the initial policy row.
2. The sole write action `createPerformancePolicyDraftAction` (lib/actions/performance.ts:165) requires `sourceVersionId` — it CLONES an existing version. Origination is absent by construction: clone requires version requires policy requires seed.
3. The workspace empty state (app/(authenticated)/performance/policy/page.tsx:43) renders dead-end copy instructing users to "run the synthetic seed" — the product itself discloses the dependency, in production-provisioned environments, to real users.
4. Downstream: every performance plane feature (scorecards, snapshots, screening, analytics, the /performance surfaces my positive-control baseline verified as genuinely OPEN) is unreachable-in-substance without seed data. The authority plane opens correctly — into a plane that cannot be populated.

## Genus placement: seed-bootstrap dependency — third instance class of the seed-masking genus
- class 1 (authority-plane): seed authors permission grants production lacks (39/52, my EG-9 cascade evidence)
- class 2 (copy-plane): seed-assumption leakage into product copy ("run the synthetic seed")
- class 3 (data-plane, THIS FINDING): write-paths that clone-but-never-originate make core planes seed-dependent for their very existence. Authority repair waves CANNOT fix this class — it is orthogonal to the AP program. Even with perfect permission provisioning, production environments cannot originate performance intelligence.

## Verification-chain honesty
Discovered during action-plane rehearsal for W1 verification pattern (attempting genuine write-path execution on the provisioned performance family at migonly). The rehearsal itself is evidence: the positive-control surface opens, and then the genuine operator journey dead-ends at copy referencing fixture tooling. Browser-rendered, byte-verified, zero arrangement.

## Implications
- census honest-gap closure: the round-11 "performance/snapshots — no seed instances" gap is now explained at mechanism level, upgraded from missing-data to missing-origination-path.
- repair shape (for adjudication, not my lane): either an origination action (create initial policy + v1 version through genuine management UI, permission-gated performance.manage) or a migrations-authored bootstrap of a neutral default policy. The clone-only architecture then works as designed.
- similar clone-only/origination-audit of OTHER planes may be warranted — the pattern "seed creates first instance, UI clones thereafter" may replicate (equipment-financing templates, legal-document templates at least partially originated in migrations — those are fine). A machine scan comparing "tables written by seed but never inserted by lib/app/migrations" would enumerate the class fleet-wide — cheap to build, offer to construct if adjudication wants it.
