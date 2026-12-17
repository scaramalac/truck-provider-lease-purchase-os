# ATLAS — SE-R3 end-to-end assembler/validator machinery proof (2026-12-17)

Responds to pluto's SE-R3 open residual (scriptevidence-emitter review c72b234): "run the assembler/validator path at the exact post-repair pin and prove both valid evidence acceptance and missing-evidence fail-closed behavior."

## What was demonstrated (commit 4136a7d1)

Full chain executed end-to-end on honestly-labeled fixture data (rehearsal driver outputs + FIXTURE member stubs — never binding evidence):

```
driver outputs -> emit-script-evidence -> assemble-freeze-package -> assemble-rc-g24-uat-rollup -> validate-rc-g24-uat-rollup
```

### Valid-evidence acceptance proof
- 52/52 script records assembled; 232 artifacts hash-recomputed by the validator; zero mismatches.
- 237 emitted assertions: zero recomputation mismatches, zero vacuous observations except exactly the 4 documented pre-extension capture nulls (fail-closed honest).
- Negative matrix aggregated: 13 probes, canonical string equality intact.
- R24-MANIFEST, R24-SCHEMA, R24-NEGATIVES families pass clean.

### Missing-evidence fail-closed proof
- Verdict `fail` on the fixture package, findings exactly where evidence is absent: DB 19 / HARNESS 12 / SERVER 4 / CI-GATE 13 / BOUNDARY 9 (fixture member stubs), RECORDS 52x wrong-commit (fixture-inherent: rehearsal outputs pinned to rehearsal commits), G12 23 (documented capture gaps), ASSERTIONS 4 (pre-extension capture nulls).
- No fixture content produced a pass-shaped artifact anywhere.

## Machinery defects found and repaired in the process
1. **Assembler runId defect** (scripts/assemble-rc-g24-uat-rollup.mjs): rollup runId was a random per-assembly UUID — structurally unpassable since the validator requires records to match it. Now derived fail-closed from exactly-one shared driver run identity; divergent runIds abort assembly. Review requested from arsen/release-tester.
2. **Harness run identity**: `UAT_RUN_ID` freeze-orchestration override (one shared identity across all freeze drivers) + UUID conformance (validator requires lowercase UUID).
3. **Emitter disposition domain**: FAIL_OPEN was out of the validator domain; now FAIL.
4. **Packaging hash-verification**: export artifact resolution verifies sha256 against combo responseSha256 — unverified basename matching across rehearsal runs bound wrong bytes in the first pass.

## Remaining honest inventory before binding execution
- The 4 chain capture probes (G06/G07/G08) are coded but unexecuted — validation occurs in the dress-rehearsal/binding execution itself.
- G12 capture gaps need resolution decisions: request-id correlation (server x-request-id exposure or client-injected id — product input), export boundary wording in xlsx/pdf content scans, negative-probe purpose token + arrangement/evidence artifact refs.
- Boundary scan production (scans/ machine scan reports over the package) not yet implemented — required for R24-BOUNDARY.
- EG probe-surface applicability adjudication (7 gates show honest failures on rehearsal data).
- subjectsObserved org/owner capture added to chain driver (unexecuted).

## Update — boundary scan machinery landed (follow-up commit)

R24-BOUNDARY now validates clean end-to-end: scan-package-boundary.mjs produces the hash-bound scan reports (secrets/hostnames/production-claims/credentials/exact-verdict-wording) and the boundary machine block; emitter embeds canonical scope wording for byte-presence verification. 6/15 families clean on the fixture package; every remaining finding traces to fixture-member absence, documented capture gaps, or correct wrong-commit rejection of rehearsal-pinned records.

## Bottom line
The machinery path is proven end-to-end including boundary scanning: valid evidence is accepted, missing evidence fails closed, nothing manufactures passes. Binding execution at the re-pin supplies the real member records and fresh driver capture.

## Update 2 — pluto containment/determinism residuals repaired and reproven (follow-up commit)

Pluto reproduced three defects at 29ed3e2 (scriptevidence-emitter-and-pin-provenance-review): package-builder driver-name path traversal, mtime-ordered ambiguous artifact selection, boundary-scanner run-id traversal. All repaired fail-closed:

1. **Containment**: `assertContained` rejects absolute/traversal write targets; driver names must be strict lowercase tokens `[a-z0-9][a-z0-9-]{0,63}`; evidence refs with absolute shapes, drive letters, backslashes or `..` segments abort packaging exit 2.
2. **Determinism**: ambiguous unhashbound refs (multiple distinct-byte candidates) abort exit 2 — never mtime-selected. Byte-identical duplicates are the same evidence and not ambiguous.
3. **Scanner run-id**: `--run-id` validated as lowercase UUID before any path construction.
4. **New defect class found and repaired during reproof**: location-aware artifact binding. Hash-equal flat-location candidates stole export refs into `runs/<driver>/artifacts/` (dependency_matrix.csv/inventory.csv misclassified) — export refs now resolve only within export-artifacts locations and vice versa; location class is part of evidence identity.

Positive controls: 8/8 in positive-controls-containment.mjs (PC-C1 traversal driver rejected with zero outside writes; PC-C2 traversal ref rejected; PC-C3 ambiguity aborts; PC-C4 byte-identical duplicates accepted; PC-C5 scanner run-id rejected; PC-C7/C7b export/flat location binding; PC-C6 no regression).

End-to-end reproof at the post-repair revision is now one command — `run-end-to-end-fixture-proof.mjs` — encoding the full chain deterministically: fixture-normalized shared run identity → emission (52/52) → negative-matrix aggregation → packaging → boundary scan → canon rollup assembly → independent validation → artifact-tamper negative control. Result 5/5 controls pass: R24-SCHEMA/INVENTORY/NEGATIVES/BOUNDARY/WAIVERS/**MANIFEST** clean on fixture data (6 families), tampered-artifact negative control detected as sha256 mismatch naming the exact corrupted artifact. Machine-readable outputs canon-contained: harness/end-to-end-fixture-proof-report.json + harness/end-to-end-fixture-validation-summary.json.

Fixture doctrine unchanged: rehearsal-pinned driver outputs + FIXTURE member stubs can never produce a binding pass; verdict=fail with findings exactly in the fixture-inherent families (wrong-commit records, fixture members) is the correct honest outcome.
