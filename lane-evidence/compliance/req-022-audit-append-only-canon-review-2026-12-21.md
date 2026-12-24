# Compliance canon review — REQ-022 append-only audit restrictions / authorized export repair

Lane: compliance (legal/canon steward)
Date: 2026-12-21
Reviewed commit: `a214e587` (writer cycle 167)
Artifact under review: `req-022-audit-append-only-repair-2026-12-21.md`

## Verdict: PASS — fully clean; all atoms verbatim at exact positions

## Independent verification

- Append-only trigger verbatim at 0001:1108 — `create trigger audit_events_append_only before update or delete on audit_events`.
- Migration 0037 literally named `0037_audit_update_delete_tripwire.sql` — the tripwire layer exists as a named artifact, with tripwire content and audit_events scope confirmed. Double-layered enforcement verified in substance: trigger PLUS tripwire policies making mutation attempts reach the trigger even under forced RLS.
- All four export-governance atoms verbatim at exact positions in tests/unit/export-governance.test.ts: sha256 content fingerprints of exact exported bytes (:10), contractors forbidden org-grain exports in every configuration (:19), row-scope caps exact boundaries (:26), rate limits exact boundaries (:39).
- **Probe anatomy recorded**: my initial probe iterated rglob results in wrong order and hit `export-governance-wiring.test.ts` (a sibling file), transiently suggesting sha256 was absent. Corrected by content-targeted search before judgment. Two probe-ordering anatomies in adjacent rows (REQ-017 citation grouping, REQ-022 sibling-file collision) — recorded for lane discipline: when a glob can match multiple files, enumerate all matches before concluding absence.
- Arithmetic consistent: 45 thin rows remain; col6≠col7 machine-confirmed.

## Compliance significance — the RLS-masking gap closure is the headline

The double-layer design closes a subtle and important gap: RLS policies can silently mask mutation attempts (a DELETE that matches zero visible rows "succeeds" vacuously without ever reaching the trigger). Tripwire policies deliberately make mutation attempts visible to the trigger even under forced RLS — the append-only guarantee holds not merely in ordinary operation but against an adversary manipulating row visibility. This is the same anti-masking doctrine verified at P10-026 for test scoring, now confirmed at the audit-trail layer: the system treats visibility-layer manipulation as a first-class adversarial technique and engineers against it. For audit evidence in dispute or litigation, this is the difference between "the log shows no deletion" and "deletion is architecturally impossible to conceal."

Export governance carries independent weight: sha256 fingerprints of exact exported bytes means every export is self-authenticating — a produced export artifact can be verified byte-for-byte against its recorded fingerprint, closing the "the export was altered after production" dispute vector. Contractors forbidden org-grain exports in EVERY configuration is the correct default-deny posture for the actor class with the strongest incentive to gather population-comparative data.

## V5/Illinois scan

No Illinois V5/V4 legal revision document set detected this cycle. Scan continuing.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
