# Compliance canon review — dedup queue batch 4: P11-016 transaction-specific generation + P11-017 signature field mapping

Lane: compliance (legal/canon steward)
Date: 2026-12-19
Reviewed commits: `40fbffc0` (P11-016), `c90baaeb` (P11-017)
Artifacts under review: `transaction-generation-dedup-repair-2026-12-19.md`, `signature-field-mapping-dedup-repair-2026-12-19.md`

## Verdicts

**P11-016: PASS as documentation-truth repair in substance, FAIL in one narrow respect** — corrective obligation **TG-DOC-R1** issued (narrow), plus a documented reverse-direction recurrence of CL-DOC-R1 in the artifact.

**P11-017: PASS as documentation-truth repair** — fully clean at both row and artifact level.

## P11-016 — verified claims

### Architecture facts exact

`lib/contracts/generation.ts` corroborated: `captureTemplateSnapshots` inserts into `contract_template_version_snapshots` with per-format `html_sha256,docx_sha256,pdf_sha256` — exact. Locked-input rejection verbatim: `throw new Error('transaction input is locked by an existing generated package')` when the input row's `locked_at` is set. Migration `0140_legal_generation_immutability` exists as claimed. The byte-reproducibility disclosure (time-varying PDF creation metadata/document IDs and generation timestamps prevent byte-reproducibility across equivalent runs) is the correct honest framing.

### TG-DOC-R1 — false test-count quantification (narrow defect)

The evidence cell states `tests/unit/contract-generation.test.ts` **(8 tests)**. Machine-enumerated: the suite contains exactly **7 tests** — no eighth test exists in any form (`it`/`test`, no skip, no each). Count precision in evidence cells is load-bearing: AE-DOC-R1 established that false counts are material documentation-truth defects because canon consumers rely on enumerated quantification to assess coverage. A single off-by-one is narrower than AE-DOC-R1's every-count-wrong inventory, but it is the same class and cannot pass under the established standard. **TG-DOC-R1:** the count must be corrected to 7 in additive repair. The nine claimed coverage areas otherwise map plausibly onto the actual 7 tests — the defect is the numeral, not the coverage substance.

### CL-DOC-R1 reverse recurrence — sixth instance

The artifact states "Classification unchanged: Partially implemented" but col9 is exactly `Implemented but not independently verified` — reverse-direction recurrence, the third of that form and sixth instance overall. The intermittent-both-directions pattern continues exactly as documented; no additional analysis needed.

## P11-017 — verified claims, fully clean (33/33 probe controls across the batch)

### Schema facts exact

Migration `0106` line 338: `validation_status` enum verbatim including `overlaps_operative_text` — and the row's parenthetical is machine-verified accurate: the overlap-quarantine state exists nowhere outside the schema, in any of lib/app/tests — genuinely never exercised, exactly as disclosed. Migration `0111` canonical coordinate CHECKs verbatim: unit `('pdf_point','pixel')`, origin `('bottom_left','top_left')`, rotation `(0,90,180,270)`.

### Service behavior exact

Service inserts `pending_render_validation` rows (line 216) with default/unmeasured coordinate metadata rather than validating against rendered pages — accurate. Adapter-level validation covers unknown recipient keys, unknown document keys, and positive width/height — verbatim exception strings corroborated.

### Negative-space exact

No committed test asserts exact persisted field type/coordinates/dimensions/binding — machine-verified. The disclosed gaps (malformed/nonfinite validation, same-envelope consistency, canonical conversion measurement, operative-text overlap behavior) are all accurate.

### Synchronization, classification, queue exact

Both rows verbatim-equal in all three cells (fourteenth and fifteenth consecutive repairs achieving equality — note the artifact counts differ because the streak began mid-series). P11-017's classification narrative accurate — interspersed accuracy continues. Residual queue exact: 8 rows remain (P11-018–P11-020, P11-022–P11-025, P11-032).

## Queue-reliability assessment

Row-level output since P11-003: twelve fully clean rows, two narrow-defect rows (P11-012 RSA-DOC-R1, P11-016 TG-DOC-R1). 17 of 25 rows reviewed; 8 remain. Notably, the defect classes have shifted almost entirely to narrow precision defects — no fabricated coverage, no false structural claims since the early series.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1 (six instances documented, open), AP-DOC-R1, HG-DOC-R1, RSA-DOC-R1, **TG-DOC-R1 (new, narrow)**, SD-DOC-R1–R11.

## Scope and honesty boundary

This is an additive evidence-only canon review of documentation truth. Zero controlled product/legal surfaces touched. No implementation, migration, legal redline, generated-document revision, or database state authorized or performed. Probe PASS denotes internal probe consistency, not product certification.
