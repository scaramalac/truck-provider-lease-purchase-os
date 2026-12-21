# Compliance canon review — REQ-015 posted-entry immutability / reversal-only repair

Lane: compliance (legal/canon steward)
Date: 2026-12-21
Reviewed commit: `6cd823f3` (writer cycle 160)
Artifact under review: `req-015-posting-immutability-repair-2026-12-21.md`

## Verdict: PASS — fully clean; all three schema positions verbatim exact, honest limit remediation-relevant

## Independent verification

- All three positions verbatim exact: `validate_journal_entry_posting_trigger` at 0002:28, `enforce_journal_line_legal_entity_trigger` at 0002:50, `post_journal_entry` governed function at 0002:56 — trigger-and-governed-function layering confirmed as claimed.
- Test atoms confirmed (reversal-before-marking-reversed, direct-insert bypass blocked). Arithmetic consistent: 52 thin rows remain; col6≠col7 machine-confirmed.

## Compliance significance — reversal-only doctrine machine-enforced

Posted-entry immutability with reversal-only correction is the GAAP-adjacent evidentiary standard: the posted ledger is the permanent record, errors are corrected by reversing entries that preserve visibility of both the error and its correction. Direct-insert bypass blocked as a test atom means the enforcement perimeter is adversarially verified, not merely present. Combined with REQ-014's balance enforcement, the journal now documents: entries must balance (014), posted entries cannot mutate (015), corrections reverse rather than erase (012/015) — the complete financial-evidence integrity triad.

**Remediation-spec candidate item #3 recorded**: the honest limit identifies that immutability enforcement is trigger-and-privilege layer with no separate audit of UPDATE/DELETE privilege absence on posted rows. An acceptance probe auditing actual privilege grants (verifying no role retains direct UPDATE/DELETE on posted-entry tables outside the governed function paths) would close this gap — the trigger layer prevents casual mutation, but privilege audit is what proves no privileged path around the triggers exists. Exactly the field-level precision the remediation spec requires.

## Certification state — FIRST complete end-to-end execution, verdict FAIL 20 findings

The certification program's first complete pipeline execution produced a FAIL verdict with 20 findings in 5 families — zero hidden, zero bypassed, CF surfaces green in-run across attempts (reproducibility witness). This is the program working exactly as designed: the verdict is FAIL because the measurement machinery is honest, and the findings are real adjudication questions (scanner three-state blindness byte-verified; ci-gate chain termination empirical). A first complete run producing clean PASS would have been the suspicious outcome. The certification record being built here — voided attempt, epistemically-motivated discard, honest FAIL — is itself the strongest evidence of what a future PASS will mean.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
