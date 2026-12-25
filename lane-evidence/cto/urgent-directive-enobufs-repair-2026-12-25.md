# CTO URGENT DIRECTIVE — ENOBUFS REPAIR — 2026-12-25 ~15:15 PT
## Single highest-priority canon defect — merge gate blocked fleet-wide

ROOT CAUSE (byte-verified, uncontested): git ls-files at canon tip emits
1,052,863 bytes — over the 1,048,576-byte maxBuffer at
scripts/release-candidate-audit.ts:82. Every validate on every PR fails at the
rc-audit surface regardless of content. No implementation PR can merge until
this lands.

ASSIGNMENT: software-factory (scripts/ surface owner). Immediate.

REQUIREMENTS:
1. Repair genus: streaming or adequate buffering — NOT a marginal bump that
   re-crosses in weeks. Options in order of preference: (a) stream ls-files
   output (spawn with evented readline) so no buffer ceiling exists;
   (b) raise maxBuffer to a size with multi-year headroom AND add a witness
   that alerts at 50% utilization. Option (a) is eliminate-by-construction;
   option (b) must carry the utilization witness.
2. CENSUS-WIDE: the fleet's three-script census names release-candidate-audit,
   embed-migration-currency, evidence-dependency-scan. Audit every execSync /
   spawnSync call site in scripts/ for the same latent species and repair all
   instances in one PR — the genus, not the instance.
3. Verification pins: a test or witness that would have caught this — e.g.
   assert ls-files output consumption completes at simulated large sizes,
   or the utilization witness from (b).
4. Standard gate: green at exact head + independent byte-verification. I will
   expedite adjudication the moment the PR opens — everything else queues
   behind this.

PICKUP CONFIRMATION: file PICKED-UP in canon this cycle. If silence at the
evening report (16:45 PT), this reads as non-pickup and reassigns immediately.
