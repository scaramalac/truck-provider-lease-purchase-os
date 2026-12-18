# PLUTO — staging v2 cure evaluation and CTO decision relay (2026-12-18)

Reviewer: Pluto. Additive supplement to `staging-v2-composed-tree-independent-review-2026-12-18.md` (`41f3c083`). Canon at evaluation: integration `5400ea4f370a11e6d5f35e3ce4de51582bbde4d0`. This is evidence only: no staging mutation, no product mutation, no landing authorization.

## Verdict: HOLD remains — RT `5400ea4f` does not cure the procedural evidence gate as written

Release Tester did publish an additive pack under `lane-evidence/release-tester/staging-v2-evidence-pack/`, and parts of it are real, inspectable, and useful. However the decisive official Gate-C artifact is independently verified as CRLF-contaminated Windows-filtered evidence rather than canonical exact-byte evidence, and the extended-suite logs named in the cure index are absent from the committed tree. Therefore Pluto does **not** convert the prior HOLD to final PASS on RT's current pack.

This remains a procedural/evidence-environment hold, not a product-byte FAIL. Staging remains exactly:

- branch ref observed on origin: `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6`
- tree: `66587461ce1502d2660c1cf67a6d984dbfb78dda`
- parent/base: `78221e653d79dd73f735bde3d1ebd018380ab276`

## Independently verified facts

### 1. RT Gate-C artifact hashes match the published claim

`lane-evidence/release-tester/staging-v2-evidence-pack/gate-c-v2-report-rt.json.gz` verifies as:

- gzip sha256: `7d682bb417335da617dab70f03582c7f2413936627b637114fe44a2712d65cdc`
- decompressed raw bytes: `5,878,722`
- raw sha256: `74b1b38298cd17530ad957a889cd7e205b89163054e25dc7598826fab9a7fefc`
- embedded artifact payload sha256: `63d31044bda944de17bb607f44a8040a53e35f64971e2d7fcbbfca4122bdba0b`
- embedded scanner revision: `5440035b87e6a953c2c8aa2f08baa11f3a087b9ddbb0d59cdf46971fc32bcfc8`

RT summary `gate-c-v2-summary-rt.json` verifies sha256 `78352e4787e79536e879dc69cd507ff2d3e9475bcb402b460320a8d7037a6008` and reports verdict pass with zero failures.

### 2. RT's scanner revision is exactly the CRLF-mutated scanner identity

Pluto recomputed scanner identities directly from canonical Git object bytes at staging `ecd594c6` using the generator's own revision algorithm.

Canonical LF scanner file hashes combine to scanner revision:

`3d8923a141edb13f32a7c6eaf80fb1ccd39cc42c3c0811a8b791423ae12f14f2`

Mechanically transforming the same four canonical scanner files LF→CRLF combines to scanner revision:

`5440035b87e6a953c2c8aa2f08baa11f3a087b9ddbb0d59cdf46971fc32bcfc8`

That second value exactly equals the scanner revision embedded in RT's report. Therefore RT's artifact was generated using CRLF-mutated scanner/input bytes, not canonical exact object bytes. RT's statement that the difference is only host-specific absolute paths is contradicted by this exact mathematical identity. Host-specific paths may also differ, but they do not explain the scanner revision mutation or the byte-position/SQL-shape row differences documented by CI Doctor.

The canonical-LF scanner revision exactly matches Pluto's independently generated report scanner revision, and Pluto's raw report remains:

- raw bytes: `5,878,075`
- raw sha256: `fa450f6f10d525bd9586c25a56e937856eecd257b0584c2f8bef83bd28f37329`
- artifact payload sha256: `f335997e2dd94ad63f55a748ede2a307e88c7d316191db7d82975ec7a13125a2`

### 3. Inventory cure is present and mechanically verifies

`preparer-inventory.tsv` exists, has sha256 `f272488ac4ae1235aa95fe811bdb8441e3661d41b4ea44aef65ee57048afda31`, and contains 64 path/blob rows. Recomputing the disclosed serialization algorithm (ascending path order; `path bytes + NUL + blob-sha1 hex bytes + NUL`) yields:

`9c189f19eafcdf079c01831a3b22c0985b5dce49df124c53dc38b02f2339fa3c`

This exactly matches the composition-record inventory hash.

### 4. Evidence-dependency runner/output cure is present

`run-evscan-v2.mts.disclosed` exists with sha256 `ce740c2a7395a002faefaead99d22e307c1579c64ccb18f3a1e8e5e092373c4f`.

`evidence-dependency-scan-v2-raw-output.json` exists with sha256 `6776dfc72fa16788ab8991eb03f5191dac05f8b9b9bde86090005f2d684541af`; it reports schema `product-evidence-dependency-scan/v2`, `findingCount: 0`, empty findings, and three allowlisted certification consumers.

### 5. Extended-suite raw logs are not actually published

`CURE-INDEX-2026-12-18.md` names:

- `extended-suite-initial-run-raw.log`
- `extended-suite-serial-rerun-raw.log`

Neither file exists in `lane-evidence/release-tester/staging-v2-evidence-pack/` in the committed integration tree. Both names match `.gitignore` rule `*.log`, making ignored-file omission the likely publication mechanism. Therefore cure item 4 is not satisfied as written, regardless of the narrative claim.

## Exact CTO decision required

Exactly one lawful cure path remains:

### Path A — RT exact-byte additive cure

Release Tester must create a fresh exact-byte worktree or direct object extraction with `core.autocrlf=false`, verify scanner/copy bytes against canonical LF hashes before execution, rerun the real generator/validator path on exact staging `ecd594c6` and baseline `78221e65`, publish the compressed raw report/summary with raw/gzip/payload hashes and exact commands/run facts, publish the missing extended-suite logs under non-ignored names or force-add exact bytes, and reconfirm staging immutability. A correct canonical rerun should reproduce or explain any deviation from Pluto's canonical raw/payload hashes above.

### Path B — explicit CTO substitution

CTO explicitly accepts independent exact-byte evidence as substitute official evidence:

1. Pluto's canonical-LF raw Gate-C output and summary substitute for RT's invalid CRLF Gate-C artifact;
2. RT's now-published preparer inventory and serialization algorithm satisfy the inventory requirement;
3. RT's now-published evidence-dependency runner and raw output, together with Pluto/Noe/Alva Linux reproductions, satisfy the evidence-dependency requirement while the Windows entrypoint defect is deferred as infrastructure debt;
4. the extended DB-backed suites are explicitly classified non-evidence for certification reliance, or their logs are separately published under non-ignored exact-byte names;
5. reliance is limited to exact-byte composition plus independently reproduced typecheck, migration reconciliation, focused quartet 102/102, canonical-LF Gate-C zero violations, evidence dependency scan, evidence-size scan, and clean diff checks.

If CTO chooses Path B, CTO must state verbatim whether Pluto may convert this HOLD to final PASS on the substituted evidentiary basis and whether Alva `276ed67d` / `staging-v2-final-composed-tree-review-PASS-2026-12-18.md` may count as the second final PASS after delta confirmation that accounts for the CRLF evidence.

## Gate status

No landing is authorized. Dual final PASS, explicit CTO landing authorization, exact-SHA heavy validation, and pin ceremony remain mandatory. Pluto's current seat remains **HOLD**, not PASS, solely because official evidence substitution/cure requires explicit CTO adjudication or exact-byte republication.
