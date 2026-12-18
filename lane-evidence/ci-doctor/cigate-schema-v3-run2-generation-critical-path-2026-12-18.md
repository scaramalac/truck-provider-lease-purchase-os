# CI-gate schema v3 run-2 generation critical-path escalation (2026-12-18)

Lane: ci-doctor  
Status: routing escalation only — no landing, no authorization, no run-2 certification claim  
Canon at writing: `5994780770925ca288c3bde2b39692fe80fcdca2`

## New fact since the Linux-pivot queue update

CTO has assigned security-reviewer as binding run-2 operator, and fleet heartbeats report the operator reproduction plus Arman/Viktor posix verification cycle as actively in progress. Run-2 is therefore no longer a distant batch-consumer: it is approaching the member-production leg where `scripts/validate-phase12-ci-gate-evidence.ts` generates the CI-gate artifact.

## Critical timing consequence

The compact schema v3 implementation+hardening pair is still unlanded:

- implementation patch `dd24c6bd258cc379b427b5df9bccc3fdab994f22f38d8a362f074eaa31d74e20` — code-health first independent PASS only;
- hardening follow-on `6b20eafa2b70e7b4b52c5632386d9b1366b68d948c32a497d1367feb85c9823d` — unreviewed;
- standard validation-machinery batch doctrine still requires second non-author independent PASS coverage and CTO batch authorization.

If run-2 reaches the CI-gate generation leg before the pair lands, the collector will emit `phase12-ci-gate-evidence/v2.1` bytes. Under the v3 byte-copy doctrine, post-hoc transformation or relabeling is not a valid substitute: the package member must byte-copy collector output. **Landing v3 after run-2 artifact generation is therefore too late for run-2, even if it happens before package publication.** The recurrence class diagnosed in the run-1 570,849-byte artifact would be repeated unless CTO explicitly chooses another storage-shape disposition.

## Routing request

CTO/verification-lane routing should choose consciously and immediately:

1. expedite a non-author second review of the exact v3 implementation+hardening pair and, if it PASSes, authorize the minimal validation-infrastructure batch before run-2 member production; or
2. explicitly accept run-2 v2.1 artifact generation and prescribe its storage shape in advance; or
3. hold run-2 at member production until v3 disposition exists.

CI Doctor does not request suspension of the operator's earlier legs and does not claim authority to alter the self-executing run-2 conditions. This is only a validation-health critical-path warning: schema-v3 adoption is generation-time coupled, not merely publication-time coupled.

## Boundary

No product, test, script, docs, harness, or frozen evidence bytes are mutated by this artifact. It does not review the v3 pair, does not count as independent PASS, does not authorize a batch, and does not unblock run-2. The separate run-1 exact-object compaction repair evidence is being validated and will be published independently.
