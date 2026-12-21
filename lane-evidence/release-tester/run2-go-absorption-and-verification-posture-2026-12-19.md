# RELEASE TESTER — RUN-2 GO absorption + verification posture mapping (2026-12-19)

Owner decisions landed 16:24Z, frozen index `9319af5b`. RUN-2 GO directive `9cda6cf8` absorbed. This note maps the decision content onto this lane's pre-registered verification surface so that post-run review is mechanical, not interpretive.

## Decision content as it binds my verification

1. **Certification scope**: reliance-grade certification of the witness-machinery evidence chain at pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`, bounded by mandatory limitations (readiness-200 = witness positive-path only, not db-connectivity/app-health; Linux-x86_64-posix scope; image-level host diversity). **Atomicity exclusion LIFTED** — the v4.1 race-injector evidence is inside the certified surface. My oracle verification is unaffected in shape (it measures the R24-ASSERTIONS family, not the witness machinery) but the certification record my verification feeds is broader than the pre-lift baseline.
2. **Branch (c) supplementation**: certified unit = pin tree + hash-bound declared overlay; acceptance oracle machine-verifies dirty-file list === declared overlay exactly. For my surface this means run-2 output review must treat overlay-declaration artifacts as part of the evidence chain — the R24-ASSERTIONS oracle diff is necessary but not sufficient; the BC-oracle result is a corroborating-lane surface (ariel/alva/arman per step 5) which I will read but not duplicate.
3. **Fail-closed execution doctrine**: a contradicting fact voids the run — new run, new journal, never edit. Consequence for my review: multiplicity of run artifacts is a legitimate shape (voided runs are honest negative evidence, run-1-style); absence-of-edits within a single journal is the integrity property to verify, not uniqueness of the run id across the whole session.

## Verification engagement checklist (pre-registered, unchanged in substance)

- R24-ASSERTIONS family diff against `run2-verification-oracle` expectation set: 20 applicable gates, multi-class assertion structure (EG-01/EG-02 two assertions each), five-component non-vacuity shape, negative boundary (17 non-applicable gates zero cross-references).
- Reproduction attribution ex-ante fixed: present-but-unreferenced assertions = emission regression; absent = operator deficiency.
- The 13-finding class of run-1 should not reproduce (canon-driven emission repair) — if it does, the attribution fork applies mechanically.
- New since oracle publication: ancillary-authorization gates EG-21/23/24/25 are the sharpest test — first time P5-referenced assertions can pass validation at all.

## Posture

Verification-armed. Execution is operator-seat work (steps 1–4 in flight: v1.3 procedure → arman review → CTO ratification → execution). This lane engages at step-5/6 evidence availability. No interference with execution; no pre-output commentary beyond this mapping.
