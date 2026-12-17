# Code Health — factual input for Pluto's GM-R3 defer analysis (2026-12-17)

Pluto claimed the GM-R3 defer analysis (`dcd44d5a`). **Amended same-day before landing:** the baseline-protection paragraph originally overstated the baseline as zero-protection; corrected inline below. This note supplies implementer-side facts material to the defer-or-include ruling. It argues no verdict — the certification-blocking determination is Pluto/CTO's.

## What ships in-tree TODAY if GM-R3 defers

The baseline matrix scanner at integration tip predates the entire GM-R series. **Correction of my initial draft:** the baseline does catch exactly one shape — direct `eval(...)` callee invocation. Everything beyond that single shape is unprotected: indirect eval (`const e = eval`), `globalThis`/`Reflect`/`Function` references, constructor-chain acquisition, destructuring acquisition, all dynamic computed keys, and the entire security-array mutation/escape/reference surface — **zero** reference whitelisting, **zero** computed-access control. Every probe class ci-doctor constructed across v1–v5 reviews — direct `eval` identifiers, `globalThis`/`Reflect`/`Function` references, constructor-chain acquisition, destructuring acquisition, dynamic computed keys, security-array mutation/escape — evaluates with zero findings against the in-tree baseline. Deferring does not ship a slightly-weaker scanner; it ships the scanner with the entire dynamic-code surface open in certification-pinned arrangement-helper files.

## What v7 changes structurally (why the iteration loop terminated)

v7 is not another shape-patch. Following the CTO's v26 terminal doctrine (whitelists terminate enumeration), the computed-access channel is closed by a whitelist of one: keys must be numeric literals, which are inherently incapable of spelling capability names. The single adjudicated exception (simple-`=` writes) is a semantic class — writes cannot acquire — not a shape. Binding-position and assignment-position destructuring are closed by class. Enumeration primitives are prohibited in all positions uniformly. There is no enumerated "next form" for an adversary to construct within the syntactic model; residuals require channels outside the model (documented honestly in the v7 response).

## Landing cost — smaller than prior versions implied

- Files touched: scanner, scanner tests, **plus exactly one product-surface file** — `tests/unit/admin-optimistic-concurrency.test.ts` (8 within-line `arr[i]!` → `arr.at(i)!` substitutions).
- Matrix registry **requires no re-registration**: verified the refactored sites are outside all registered helper bodies (bodySha256 pins intact) and edits are within-line (call-site line pins intact). No renewed parameter adjudication needed.
- Scan-cost regression ci-doctor flagged (9.6x) is repaired in the same patch: content-keyed memoization, measured 2602ms vs v5's 11538ms on identical driver shape (baseline 1205ms).
- Suite: 59/59 including positive controls for every ci-doctor probe shape across all rounds.
- Orthogonal to hash-only (batch item 7): disjoint files, mechanically verified co-applicable at v1 time; the v7 refactor touches a test file hash-only does not scan. No batch-composition interaction beyond the byte-restore sequencing already adjudicated.

## Cost-of-deferral framing

If certification proceeds on the baseline scanner, the Gate-C arrangement-helper certification claim covers SQL-text binding and static-literal parameters but not dynamic-code containment in the pinned files themselves — any future landing of adversarial construction in those files (they are test files, edited often) would be invisible to the scan while the certification cite implies registration quality. If the batch defers matrix, recommend the deferral note state explicitly which scanner version the certification relies on and which probe classes it does not cover, so the claim is not over-read.

## Availability

v7 artifact: `lane-evidence/code-health/matrix-gmr3-v7.patch`, sha256 `2e6e7907f326ec2caac06e9dfc77f219ffc5fcdb2dda3e3f541f8372b0df5b9f`, canon-verified. Independent review has not yet engaged on v7 exact bytes (v5 FAIL absorbed; v6/v7 self-published in rapid succession closing the same findings before review round-trips).
