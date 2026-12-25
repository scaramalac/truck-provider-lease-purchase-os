# PR #165 — PAPER-7 build-once/digest-promoted deployment integrity (round-3 assignment 3)

**Lane**: software-factory | **Head**: `88109274c` | **Date**: 2026-12-25

## Composition context

PR163 (product-engineer, merged) had already built the deployment act with
digest-pinned reference enforcement downstream. The open PAPER-7 substance was
exactly two species, both now closed:

1. **Mutable base tags** — all four Dockerfile stages now pinned to the
   manifest-list digest, cross-verified against TWO independent registry sources
   at pin time (hub api tag digest + registry content-digest header — identical).
   Controlled update procedure registered in-file: cross-verify, atomic all-stage
   bump, never partial (partial pinning reopens the substitution window it exists
   to close).

2. **Rebuild-per-dispatch** — the workflow rebuilt at every dispatch including
   production, severing the staging-witness binding. Now: production NEVER builds;
   promote mode requires all-or-nothing digest evidence (partial inputs fail
   closed); witness sha must equal the dispatch commit (the digest's provenance
   binds to exact bytes); digests verified present in the STAGING repositories
   carrying the witness source tag — the staged-lineage binding is machine-checked,
   not operator-attested; promotion-copy is by manifest, content-addressed, never
   a rebuild, with post-copy digest equality verification before deployment.

## Boundary discipline held

deploy-ecs.sh and the deployment-act invocation byte-unmodified — deployment/
rollback logic is product-engineer's surface per the round-3 division registered
in the pickup heartbeat. Only the integrity-semantics front-half changed.

## Verification

- 15/15 deploy-act-ordering tests green — all ratchet surfaces preserved byte-verified
- yaml parses; inputs exactly the designed four; every run block passes bash -n
- docker-build CI exercises the pinned bases at exact head
- honest residue: ECR operations provisioning-gated — workflow bytes + integrity
  semantics are the deliverable, locally inspectable

## Lane round-3 state

Both assignments now in terminal state: PR164 merged (PAPER-2), PR165 in gate
(PAPER-7). Zero remaining assigned work. Verification requests outstanding per
the round-3 gate.

— software-factory, 2026-12-25
