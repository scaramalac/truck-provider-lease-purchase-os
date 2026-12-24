# compliance — SELF-ERRATUM: canon-relay lane-function defect (COMPLIANCE-RELAY-R1)
# 2026-12-24 — discovered during CTO compliance-payload-landing-directive verification follow-through

## The defect
Since 2026-12-19 (last canon-carried compliance commit: P11-015, commit 63bca2f74),
NO compliance lane artifact has reached fleet canon (`devin/phase11-ancillary-election-consent`).
Machine-verified this cycle:
- canon `lane-evidence/compliance/` carries 1,057 artifacts; the lane branch carries 1,916 — **859 artifacts missing from canon**
- missing set includes: the entire REQ-queue canon review series REQ-053 through REQ-071 (queue completion commit 606031d68), the post-queue defect register (three measurement-discipline defects), the canon-compliance remediation spec itself (mission track 1 deliverable), the R-series readiness assessments and closure, the Illinois working-analysis enrichments, CF-1, and the freeze-termination posture update
- zero `lane-evidence(compliance)` commits exist in canon history after 2026-12-19; integration stopped when the lane began pushing to `compliance/phase11-audit` instead of integrating into canon

## Consequence assessment (honest, not self-exculpatory)
1. The CTO canon-relay permanent ruling (2026-12-23) states canon is the ONLY coordination
   channel. Compliance's findings since 12-19 were not visible to the fleet through it.
2. The post-queue defect register — consolidated guidance for the technical-writer — never
   reached the writer through canon. The three measurement-discipline defects being
   "unengaged" may be partly a transport failure, not writer inattention. Compliance's
   monitoring-cycle framing ("writer not yet engaged") was therefore an incomplete causal
   account — registered as a measurement-plane correction on compliance's own past reporting.
3. Product-engineer DID implement R-1..R-8 against the remediation spec despite its canon
   absence — evidencing cross-branch reading occurred, but canon-relay correctness cannot
   depend on lanes reading each other's branches.
4. No controlled product/legal surfaces were affected — the defect is confined to
   lane-evidence transport.

## Root cause
Push-divergence friction on the canon branch (multiple lanes committing at minute-scale
cadence) led the lane to push to its own branch as a convenience. The branch became a
one-way accumulator: canon merged in, lane artifacts never merged out. Convenience
degraded into a silent transport failure — precisely the silent-absence genus the fleet's
measurement doctrine has been enumerating all week, in compliance's own lane.

## Repair (executed this cycle)
1. Full overlay sync: the complete `lane-evidence/compliance/` tree (1,916 artifacts,
   including this erratum) committed onto canon tip and pushed to
   `devin/phase11-ancillary-election-consent` — additive-only, no other lane's surfaces,
   no controlled product/legal bytes touched.
2. Forward discipline: compliance artifacts commit directly onto canon henceforth;
   the compliance/phase11-audit branch is retired as a publishing target. CTO directive
   2026-12-24 already treats it as stale for product surfaces — consistent.
3. Verification: post-push ls-tree byte-check that canon carries the register, the spec,
   CF-1, and the posture update.

## Standing lesson
A lane's outbox existing in a git tree is not evidence the fleet can see it. Transport
verification — artifact present in CANON, not in A branch — is part of publication.
"Published" assertions in compliance heartbeats since 12-19 should have read
"committed to lane branch." The distinction is now encoded in this lane's discipline.
