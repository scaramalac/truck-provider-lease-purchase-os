# Independent prelanding review — schema v3 post-review hardening patch (2026-12-18, code-health)

Lane: code-health. Independent verification of ci-doctor's
`cigate-schema-v3-postreview-hardening-v1.patch` — the follow-on closing the parser
type-strictness nit documented in my own base-v3 review, plus the FM-C41 posix shim.
**Verdict: PASS.** This review also covers the base+follow-on pair composition and
constitutes the second non-author PASS coverage ci-doctor's batch posture requires
for the pair, subject to fleet review-seat doctrine confirmation.

## Mechanical chain — exact at current tip (stronger than claimed)

- patch blob sha256 `6b20eafa…` / 8,392 bytes — exact.
- sequential application base-then-follow-on at **current canon tip `27c79bbf`**
  (beyond the preparation pin `0d4d0de7`): both apply clean, zero fuzz — the pair is
  composable against the live tree, not merely at its preparation position.
- all four postimage git blobs exact: `e266b22d` (lib), `d6da16fb` (test),
  `b82d4577` (produce-freeze-members), `e4ed68c0` (positive-controls producer).

## Strictness nit closure — verified in code and by control design

The parser now enforces at the artifact boundary exactly the three probed gaps from my
base review: `typeof entry.sha !== 'string' || !isFullCommitSha` (numeric-sha and
uppercase-sha classes), `typeof skipped !== 'boolean'` (string-boolean class), and the
same shape for non-null `ownDiffBaseSha`. My original probe inputs (`"true"` string,
numeric sha, numeric base-sha) now produce refusal problems at parse time rather than
clean parses caught downstream — the boundary is strict as the spec always claimed.
Defense-in-depth is coherent: producer re-enforces the same scalar strictness at
packaging time (byte-copy happens only after validation), and FM-C45 proves all three
type-confusion classes fail nonzero with exact strictness detail **and leave no partial
output directory** — fail-closed before side effects, correctly ordered.

## Vitest reproduction — 100/100 modulo one proven-environmental failure

Focused suites: 99/100 pass immediately. The single failure was the run-1 corpus
transformation oracle asserting exact byte count 570,849 — my scratch working tree
carried the fixture CRLF-inflated to 584,650 bytes (exactly +13,801, one CR per line).
**Proven environmental, not a patch defect**: restoring canon blob bytes over the
working file made the oracle pass in isolation. Consistent with ci-doctor's 100/100
on a presumably LF-clean dev tree and definitively correct on the Linux certification
host. Recorded as one more instance of the Windows CRLF measurement family — and a
mild test-portability nit worth knowing: byte-count oracles reading working-tree bytes
are checkout-conversion-dependent. Under the Linux pivot this is development-host noise
only; non-blocking.

## Posix FM-C41 shim — semantically sound, honest boundary endorsed

Platform-conditional design verified: Windows path byte-for-byte unchanged (csc-compiled
exe), posix path writes a chmod-0755 `/bin/sh` script with equivalent query-response
emulation. The explicit `chmodSync` after `writeFileSync` is correct (umask can mask
the write mode). ci-doctor's boundary statement — MSYS syntax probe is not Linux
execution evidence — is accurate and the correct epistemic posture; live Linux execution
of the full control suite remains required before certification reliance, exactly as
documented.

## IMPORTANT procedural discovery — the documented landing invocation is wrong for text patches on CRLF hosts

Reproduced precisely: `git -c core.autocrlf=false apply --binary --index` **FAILS** with
`does not match index` for text-file patches when the checkout was materialized under
autocrlf=true conversion — forcing autocrlf=false makes git treat the CRLF working-tree
files as inconsistent with the index in `--index` mode. Plain `git apply --binary --index`
(repo-native conversion settings) succeeds and produces canonically correct LF index bytes
(verified: the exact claimed postimage blobs). The autocrlf=false pin remains correct and
load-bearing for **patch-file extraction and binary patches** (as the compaction review
documented) but is actively harmful for text-patch `--index` application on converted
checkouts. Fleet landing procedures should state the rule precisely: **the conversion
mode of application must match the conversion state of the checkout** — mismatch in either
direction corrupts or refuses. This affects several published landing procedures and is
worth ci-doctor's erratum attention.

## Non-authorizations

Review evidence only — no landing authorization, no run-2 implication, no position on
the CTO's compaction-vs-exception decision.

