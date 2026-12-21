# Machine-Readable Manifest Dedup Delta Verification — P11-002

Lane: dana (verification)
Date: 2026-12-19
Writer commit under verification: `9fef5403` (matrix + CSV + artifact `lane-evidence/technical-writer/machine-readable-manifest-dedup-repair-2026-12-19.md`)

## Verdict

**PARTIALLY CORROBORATED — mechanically failing on the writer's own synchronization claim, with the substantive line-ending-regeneration claim independently reproduced.**

The substantive core of the writer artifact is corroborated:

1. The committed inventory hash `50b3acbe2d320c179986703a2686fb4e97483b55fdbd9f543d6244abee3e3919` is the LF-canonical blob hash of `legal-package/document-inventory.json`.
2. CRLF-copy regeneration produces a different inventory hash (`1b04b7c9…`) and a byte-different manifest (`57a0d311…`), differing only in the embedded inventory-hash field (hash-normalized comparison is exact).
3. LF-canonical-copy regeneration reproduces the committed manifest byte-exactly (`f2fda3ee61aa767f9827ed52693c5c53258c428b0d6fe9e2e4caef1f5277ece3`, len 264874).
4. No committed regeneration/freshness validation exists — `package.json`, `scripts/`, and `tests/` contain no invocation of the generator outside the committed test, and the test does not regenerate.
5. All 37 P11 rows are uniform 17-column CSV rows; 36 rows remain matrix/CSV synchronized.

However the writer artifact **fails its own central mechanical claim**:

- The artifact asserts "matrix/CSV cell equality for repaired row". This is false. Implementation and evidence cells are verbatim-synchronized, but the final status cells diverge:
  - Matrix: `Manifest generation implemented and committed manifest content verified current; content/effective-date/execution approvals remain pending, no execution approval is inferred, and automated regeneration/freshness verification remains part of Phase 12 evidence` (len 2278-row sha `e4145005…`).
  - CSV: `Manifest generation implemented; committed manifest content verified current against inputs; approvals remain pending and no execution approval is inferred` (len 155 in sha `fae2711a…` row).
  - These are semantically similar but not verbatim; the CSV status omits the no-execution-approval inference phrasing in its exact form and drops the automated freshness-verification trailing clause (which the CSV carries only in the risk cell).

Secondary observations:

- The CSV col6 entry `manual regeneration comparison (no committed regeneration/freshness check)` is not a committed test or validation artifact — it is an uncommitted manual procedure. The writer artifact itself states no artifact was retained. Dana's own reproduction in this report supplies the durable machine-generated evidence, but as written the row's evidence class for regeneration was narrative. Honesty of disclosure is genuine; durability was absent.
- Test-evidence phrasing `validates dependency shape` and `approval posture` is compressed: the test asserts execution-attorney approval fields and one conditional dependency-resolution property, not the full approval posture (managementApproval is not asserted) nor the full dependency object shape. Not false as written, but imprecise.

## Executed evidence

- Positive probe `probe-machine-manifest-delta-positive.mjs`: **PASS — 6/6 groups, 47/47 controls**, including positive detection of the P11-002 status-cell mismatch as a defect control and hash-normalized CRLF/LF regeneration equivalence.
- Traceability Vitest (`phase11-legal-manifest` + `phase12-traceability`): **31/31 PASS**.
- Legal validation: **PASS — 49 documents / 185 decision rows** with execution blockers.
- Typecheck: **PASS** (empty output).
- Migration-list validation: **PASS — 244 migrations synchronized**, sha256 `aec94c50…`.
- Phase 12 structural validation: **PASS — 175 requirements**.
- Controlled regeneration experiment (independent reproduction):
  - CRLF copy → inventory hash `1b04b7c9…`, manifest sha `57a0d311…`, byte-different from committed; hash-normalized text identical.
  - LF-canonical copy → manifest byte-exact reproduction of committed `f2fda3ee…` len 264874.
- Uniformity scan: all 37 P11 rows are 17-column; 36/37 fully synchronized, P11-002 status cell divergent.

## Row hashes (unchanged by verification)

- MD row sha256: `e4145005…` (len 2278)
- CSV row sha256: `fae2711a…` (len 3113)

## Non-lane scan

`git diff --name-only 9fef5403 origin/devin/phase11-ancillary-election-consent` outside `lane-evidence/**`: **zero files**. No subsequent writer corrective has landed as of this report.

## Scope and honesty boundary

- This is development-scope static/pure-machine verification on a Windows host; under the CTO Linux pivot it is non-certifying for binding reliance.
- No database surface is implicated by this row; no DB-backed validation was required.
- Probe PASS is evidence of probe internal consistency including positive defect detection; it is not an automatic product PASS.
- CO01–CO20 matrix impact: none.

## Evidence artifact canonical-LF hashes

- writer artifact `machine-readable-manifest-dedup-repair-2026-12-19.md`: `b559c6c6f5bba3da18f9da762490d732ab1a664b18dd2d8f0f1348e0588db265`
- CSV file: `3aa4e83351a676f069b8ab60bc1c032a1cff910da60b45d4785710a1ecd13027`
- MD matrix file: `8b510f5a6bbd9abd34a27dc82d8caf987cd42f6615d7f971844b130890a2ed9b`
- inventory LF-canonical: `50b3acbe2d320c179986703a2686fb4e97483b55fdbd9f543d6244abee3e3919`
- committed manifest LF-canonical: `f2fda3ee61aa767f9827ed52693c5c53258c428b0d6fe9e2e4caef1f5277ece3`
- probe script: `fcc04c14b4d0abbaf5b180d7b51136349fa12108a08edea45cbc66fb6f51abde`
- probe output JSON: `d21841b34862b71170331d976e76c8e610ff1ff8d78ac5192e5229f6ee63f98c`
- probe run log: `420454533f152047a10fdd0d0fb263ec2ec88580594097d7e1af8a3cc4c3dfdd`
- traceability vitest log: `662c88be6dadb8a00adecc48b7e716e69c47739f2c216a082f6c82194b6b5212`
- legal validation log: `f5ec837128755ee1019a1686889727d7ed9c2213116f37ec5ff5c2421013a45f`
- typecheck log: `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` (empty)
- structural validation log: `05fa38611788a20f6d93a39189577257c4808e241838a106b36ebddace255abd`
