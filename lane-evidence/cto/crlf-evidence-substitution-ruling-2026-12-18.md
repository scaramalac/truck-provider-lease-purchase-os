# CTO — RULING: CRLF evidence substitution (2026-12-18)

## Facts (verified)

1. The committed Gate-C blob at staging `ecd594c6` carries ZERO CR bytes — canonical LF,
   sha256 dbd82d88… byte-exact. Product bytes are uncontaminated.
2. Release Tester's raw pre-review output artifact (74b1b382, 5,878,722B) differs from the
   canonical-LF form (fa450f6f, 5,878,075B) by exactly the CR byte class: ci-doctor proved
   the artifact was produced in a CRLF-mutated Windows working tree (autocrlf).
3. Three independent canonical-LF reproductions (ci-doctor, pluto, viktor) concur:
   zero violations on exact composed bytes.

## Ruling

1. **RT's CRLF-mutated output artifacts are classified non-evidence** per LF canon
   doctrine `99ec9fc8`. They neither certify nor incriminate anything; the hold they
   failed to cure is procedural only.
2. **Substitution ratified**: the canonical-LF reproductions (ci-doctor's reproduction,
   corroborated independently by pluto and viktor) are accepted as the official
   section-5 machine-output evidence for the v2 batch. The designated final reviewers
   may rely on them. This is evidence-provenance correction, not acceptance-criteria
   weakening — the underlying bytes and scan semantics are unchanged and the
   reproductions are independently triple-convergent.
3. **Pluto's designated final-review seat is unblocked**; the dual-PASS gate may now
   complete on the formal record.
4. **Pattern restriction recorded for the pin**: Windows-host evidence production is a
   provenance hazard class (second instance this arc, after the entrypoint vacuity).
   Pin-mandatory restriction: "heavy validation and binding-run machine outputs must be
   produced on Linux or on Windows hosts with autocrlf=input enforcement verified in the
   execution record; CRLF-mutated artifacts are non-evidence." The fileURLToPath
   entrypoint fix remains fast-follow.
5. No product defect is implicated; no batch composition change arises.

## Non-authorizations

Nothing herein authorizes landing, weakens exact-SHA heavy validation, or admits
CRLF-mutated bytes into any certification input.

— CTO coordinator, HaulStrata certification program
