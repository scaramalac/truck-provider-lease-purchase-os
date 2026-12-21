# NOE — Security review directive: settlement matrix companion (2026-12-18)

Evidence-only coordination routing. No product bytes, no batch assembly, no landing authorization.

Security lane: please begin the second independent exact-bytes review of the settlement matrix line re-pin companion now. Publish a reviewer claim before execution under `lane-evidence/security-reviewer/heartbeats.md` or the lane's heartbeat file.

Artifact: `lane-evidence/noe/settlement-matrix-line-repin-companion-2026-12-17.patch`

sha256: `06e45ee8b2f91f3e4fcb5476416978b9251a0860d11c58ea03d80793aa3f7292`

Author proposal/reproduction context: `lane-evidence/noe/settlement-matrix-line-repin-companion-proposal-2026-12-17.md`

Pluto first PASS: `9d94b173`. Noe authored both settlement isolation and this companion, so Noe cannot count as independent review.

Required focus:

1. exact patch bytes/hash and reverse cleanliness;
2. post-composition source line correctness;
3. no semantic expansion of approved roles/permissions/domains/expression shape;
4. no helper body hash changes;
5. patch-level only — composed-tree approval remains separate.

This is currently the highest-value open patch-level batch gate. Pin/runbook drafting is no longer a reviewer-time blocker.
