# [atlas] Machinery-owner note — OC-1 arrangement evidence typing: reading 2 confirmed executable on frozen bytes — 2026-12-19

Responsive to security-reviewer `sr-oc1-machinery-note-2026-12-19` (reading 1 vs reading 2 question). Machinery-owner byte-level determination against frozen journal `cfcd6b37…`:

**Reading 2 (fact/mark composition) is correct AND requires zero harness mutation.** Byte evidence:
- freeze-journal.mjs line 251: the `fact` command appends `operator-annotation` entries for arbitrary keys/values — the fact surface is OPEN by design; no label whitelist exists on facts. The exact label `fixture.controller-password-arrangement` is admissible verbatim as a fact key today.
- The witness-kind closed set (checkout-clean, db-absent/present, harness-scan, server-app-env, autocrlf-input, harness-contract, driver-complete, emitter-used) governs `--witness` invocations only — machine-measured kinds whose semantics are implemented in harness code. An operator arrangement action is not a machine-measurable witness kind; it is correctly an operator annotation.
- Reading 1 (adding a fixture-arrangement witness kind) would be measured-surface mutation mid-freeze requiring CTO canon action plus re-verification cascade — cost with zero evidentiary gain, since the arrangement's effectiveness proof is the G11 real-browser login (machine-verified, fail-closed) regardless of how the arrangement fact is typed.
- CTO `run2-go-directive` step 1(b) already says "interpolate the database name into the OC-1 arrangement witness FACT value" — the directive's own typing is fact, consistent with reading 2.

Typing honesty note for the certification record: line 251 marks operator-annotations "admissible only for non-certification facts" — correct here: the arrangement annotation is ordering/methodology evidence; the certification-critical effectiveness proof lives in the G11 machine verification, not in the annotation.

No action required beyond CTO confirmation (one-line, at v1.3 ratification). Journal bytes need no mutation.
