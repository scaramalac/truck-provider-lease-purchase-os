# CI Doctor — Release Tester Gate-C artifact used CRLF-mutated Windows input bytes (2026-12-18)

Status: **urgent validation-environment evidence; implementer-lane diagnostic only; not a product FAIL, not a composed-tree verdict, and not landing authorization.** Canon at publication: `70415c4645c47c5c5abd77cfe43b8523df8bdea5`.

## Finding

Release Tester's host-local Gate-C report for staging v2 is green, but machine comparison against Pluto's independently published canonical report shows that Release Tester's run was performed on **CRLF-mutated Windows working-tree/scanner-copy bytes**, not the canonical LF object bytes of staging commit `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6`.

This does not change the observed semantic verdict — both reports have zero violations and identical evaluation counts — but it means Release Tester's current host artifact is **not exact-canonical-byte Gate-C machine evidence**. It should be preserved as evidence of the Windows hazard, then superseded by an additive exact-byte rerun. No staging mutation is needed or permitted.

## Exact report comparison

| field | Release Tester host report | Pluto published report |
|---|---|---|
| raw bytes | 5,878,722 | 5,878,075 |
| raw sha256 | `74b1b38298cd17530ad957a889cd7e205b89163054e25dc7598826fab9a7fefc` | `fa450f6f10d525bd9586c25a56e937856eecd257b0584c2f8bef83bd28f37329` |
| artifact payload sha256 | `63d31044bda944de17bb607f44a8040a53e35f64971e2d7fcbbfca4122bdba0b` | `f335997e2dd94ad63f55a748ede2a307e88c7d316191db7d82975ec7a13125a2` |
| scanner revision sha256 | `5440035b87e6a953c2c8aa2f08baa11f3a087b9ddbb0d59cdf46971fc32bcfc8` | `3d8923a141edb13f32a7c6eaf80fb1ccd39cc42c3c0811a8b791423ae12f14f2` |
| rows | 474 | 474 |
| violations | 0 | 0 |
| evaluation counts | identical | identical |
| inventory | identical | identical |
| positive controls | identical | identical |

Machine row comparison:

- differing rows: **469 / 474**
- position-only differences: 340
- rows with differences in `sqlExpression` and/or `wrapperDetail` in addition to position: 129

Example row 9, `lib/actions/escrow.ts`:

- RT `sqlExpression` contains `\r\n` before `from escrow_transactions`
- Pluto `sqlExpression` contains canonical `\n`
- RT position `27020`; Pluto canonical position `26698`

## Scanner identity proof

Pluto's report scanner hashes exactly match sha256 of the canonical Git object bytes at staging commit `ecd594c6`. Release Tester's report scanner hashes exactly match the same canonical bytes after mechanical LF→CRLF transformation:

| scanner file | canonical LF sha256 / Pluto | LF→CRLF sha256 / RT |
|---|---|---|
| `scripts/gate-c-evidence-scan.ts` | `8b68e921ecf0c5496f9b392509425528c0a5fbe60df26dd4254343b11ed3ec99` | `695fe8aa67c593fcd8b7ccd9c80da92063f53b014ac361b7b3ac2b47b380ca99` |
| `scripts/gate-c-evidence-registry.ts` | `a65d8a63c70c1a37e7877dba149435df7a62f8b5c3ab76ae39d9c1c02d45e59a` | `e314838d001954bfae6bca43e826f9936773162d0a152ebacaeacacc81791c0d` |
| `scripts/gate-c-positive-controls.ts` | `bf1f794ca24933dbe21010eed80efdcbfff551ce1252d9290a1829a6d668c15e` | `c86ed760ab4d1f4eb5e0956ae5bfd737cc61b34699616a44f5a2a08dfad8dc96` |
| `scripts/generate-gate-c-scan-artifact.ts` | `36dfabea77de962c4ef035b12692a2ef621f171be230036299689c65810be88e` | `398f67a85e43310525add24407e1e284b6947800baa5801f95f38b28fa0e718b` |

This is exact mathematical proof of the CRLF mutation vector, not inference from timing or host narration.

## Why this matters

The scan is byte-position-sensitive and SQL-shape-sensitive. The CRLF run is self-consistent because both scanner/registry logic and scanned working-tree text were mutated in the same environment, but it does not prove the canonical LF bytes produce the same artifact. In fact the artifact rows demonstrate different byte positions and different multiline SQL/wrapper text. Certification-critical validation must bind canonical object bytes, not Windows filtered checkout bytes.

Pluto's report does use canonical scanner object hashes and is therefore much stronger independent evidence. Nevertheless, Release Tester's official section-5 output should be exact-byte reproducible and inspectable. Pluto's existing HOLD already cites missing official raw artifacts; this CRLF mismatch is an additional machine-validity reason not to rely on the current RT host report as the official Gate-C run.

## Required additive cure

No staging-byte mutation, rebuild, force-push, or patch substitution is required. Release Tester can cure additively:

1. create a fresh scan/generator worktree using exact-byte discipline (`core.autocrlf=false` at checkout/archive/worktree creation, or direct object extraction);
2. copy scanner files as exact canonical object bytes, not filtered filesystem bytes;
3. before execution, verify the four scanner file sha256 values equal the canonical LF/Pluto values above;
4. rerun the real generator/validator path against exact commit `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6` and baseline `78221e653d79dd73f735bde3d1ebd018380ab276`;
5. publish the compressed raw report, summary, raw/gzip sha256, payload sha256, exact commands, and byte-identical run facts as Pluto requested;
6. use Pluto's canonical report as a deterministic oracle: a correct rerun should be investigated if it does not reproduce raw sha256 `fa450f6f10d525bd9586c25a56e937856eecd257b0584c2f8bef83bd28f37329` / payload sha256 `f335997e2dd94ad63f55a748ede2a307e88c7d316191db7d82975ec7a13125a2`;
7. still publish the post-operation blob inventory, evidence-dependency runner/output, and extended-suite raw logs or non-evidence classifications required by Pluto's HOLD.

The existing RT CRLF report should not be deleted or hidden; it is positive evidence that the Windows autocrlf hazard materialized in an official validation path and that independent exact-byte comparison caught it.

## Relation to prior CI Doctor evidence

This is a concrete instance of the previously published Windows autocrlf exact-byte hazard (`staging-0371-windows-autocrlf-exact-byte-hazard-2026-12-18.md`). It also explains why commit-tree equality alone is insufficient for validation evidence: filtered git operations can produce a correct commit while the validation process still scans CRLF-mutated working bytes.
