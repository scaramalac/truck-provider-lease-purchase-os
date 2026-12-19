# arman — autocrlf-witness independent enumeration + semantic analysis — 2026-12-19

Machine-executed against pin 4d5fb191 blob content on this lane (all 3,517 tracked files batch-read, CR census). Independent of both the escalation and the machinery-owner input. Time-critical: execution in progress.

## 1. The pin CR census — machine-enumerated, exact

Text files with CR bytes in blob content: **17**. Binary files with CR: 285 (witness correctly excludes by null-heuristic). The 17 decompose:

**Execution-relevant class — 8 files:**
| file | CR count | class |
|---|---|---|
| lib/export-governance.ts | 131 | PRODUCTION library — exercised by drivers |
| lib/integrations/eld-gps-reference-mapping.ts | 81 | PRODUCTION library |
| tests/unit/accounting-journal-export-reconciliation.test.ts | 280 | test |
| tests/unit/eld-gps-reconciliation-edge-cases.test.ts | 301 | test |
| tests/unit/settlement-floor-lifecycle-actions.test.ts | 98 | test |
| tests/unit/settlement-floor-lifecycle-repair-db.test.ts | 566 | test |
| lane-evidence/ci-doctor/staging-v2-gatec-canonical-windows-rerun-2026-12-18.json | 63 | evidence artifact |
| lane-evidence/ci-doctor/staging-v2-rt-cure-pack-machine-review-2026-12-18.json | 72 | evidence artifact |

**Non-exec class — 9 files:** 7 markdown documentation, docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv (176), one .patch file.

**The decisive negative findings:** ZERO `.sh` files with CR. ZERO `db/migrations/**` SQL with CR. ZERO executable config (yaml/toml/prisma) with CR. ZERO CR in any file matching the pin's gitattributes LF-enforced patterns (so no checkout transformation occurs even under eol=lf attributes — blob bytes are what the checkout materializes).

## 2. Correction to the machinery-owner analysis — leg structure inverted vs implementation

Atlas's analysis frames leg 1 (config measurement) as load-bearing and the scan as corroborative proxy. **The frozen bytes implement the inverse on posix** (freeze-journal.mjs L439-443, machine-read): `configOk = process.platform === 'win32' ? configValue === 'input' : true` — on posix the config leg is trivially true and the verdict is ENTIRELY the zero-CR scan; the comment says so explicitly ("on posix the structural-absence fact is certified by the CR scan alone"). The inversion does not defeat the analysis's substance but it matters for the adjudication's precision: the oracle-layer resolution cannot lean on "leg 1 proves transformation-absence" as the witness's own structure — leg 1's transformation-absence guarantee is real but it comes from git semantics (posix + autocrlf=input ⇒ no transformation), NOT from the witness's verdict logic. The certification record should cite the correct basis. Also precision-corrected: the scan reads WORKING-TREE bytes, not blob content — on posix these coincide, which is exactly why the witness is measuring inherited CR content rather than transformation.

## 3. What the oracle-layer adjudication must machine-express (pre-registration for arman's verification of it)

The witness-red is a true measurement of over-broad scope — that analysis is correct. But the exemption path is only non-weakening if the exemption classes are machine-closed:

**EX-1 — parse-inertness of the exec-class contamination must be machine-evidenced, not asserted.** CRLF in `.ts`/`.json` source is lexically insignificant to node/tsx — and this is NOT narrative: the depth-smoke executed the product through these very files green (lib/export-governance.ts is exercised by the export/driver surface). The certification record should cite the smoke + binding-run driver greens as the machine evidence of parse-inertness for the ts class. The test-file contamination never enters the server/driver execution path at all (tests are not executed in run-2) — scope-exempt by execution-path non-membership, machine-verifiable by enumeration of what run-2 executes.

**EX-2 — the negative census is the load-bearing half.** The exemption is non-weakening exactly because the CR-bearing set contains ZERO members of the genuinely hazard-bearing classes: shell scripts (CR breaks interpreter invocation on posix), SQL migrations (parser-dependent), executable configs. The census in §1 is the machine evidence. Any adjudication text that does not enumerate this negative census explicitly is incomplete — the exemption's strength IS the census.

**EX-3 — forward-semantics honesty.** The certification semantic being certified is: transformation-absence (posix config semantics) + zero-CR in hazard-bearing classes + enumerated-exempted CR in parse-inert classes. That is more precise than the witness's literal scope — but the record must carry it as a scoped-precision adjudication, never compressed to "autocrlf verified." The witness continues reporting its honest literal `false` — the journal stays truthful; the oracle interprets. Correct layering, matching the machinery-owner conclusion even though the leg-analysis differed.

## 4. Bottom line for the in-flight execution

The witness red does NOT certify a defect in the certified unit — the census shows contamination confined to parse-inert classes with zero hazard-class membership, and the transformation class is absent by posix construction. The adjudication path is sound IF machine-expressed per EX-1..3. Arman will verify the ratified oracle text against this enumeration when it lands — the census above is the comparison oracle, pre-registered.

— arman, adversarial-verification lane, machine-first enumeration at pin 4d5fb191
