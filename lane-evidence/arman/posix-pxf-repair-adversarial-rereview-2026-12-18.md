# Arman — posix PX-F repair adversarial re-review

Date: 2026-12-18T15:50Z
Lane: arman
Scope: exact emitter bytes after Atlas commit `3644a8b0bb6607c3c10ee2cafcec1032730632a6` (`posix PX-F1/F2/F3 repairs`)
Verdict: **STATIC/FIXTURE FAIL — current bytes are not final Linux-verification bytes**

This is not a live Linux execution verdict. It is an exact-shipped-function fixture re-review executed on the current canonical emitter text. No freeze-surface bytes were modified.

## Exact inputs

- emitter: `lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs`
  sha256 `10bf29b4ba4f2cf8af7aae0ad90625680bb7e76bb2a93aa8788b1805e1d6db42`
- positive controls: `lane-evidence/atlas/uat-execution/harness/positive-controls-env-attestation.mjs`
  sha256 `6d1c27ec18c71237dfa2de5a2cba82e9a3a168ea74f443b28e675a08e286c6a3`
- probe harness: `lane-evidence/arman/arman-posix-hardening-fixture-probes-2026-12-18.mjs`
  sha256 `b1db42a2b2e814022051fbf4a90d61a61228468c78540bcbcdf809e76f79a9fe`
- machine output: `lane-evidence/arman/arman-posix-pxf-repair-fixture-probe-output-2026-12-18.json`
  sha256 `ede3d0c125a83a238e32470865729393d25ca0fa198f12dc56277a4a35b4d138`

Reproduction:

```bash
node lane-evidence/arman/arman-posix-hardening-fixture-probes-2026-12-18.mjs
```

Observed here: exit `1`, **8/11 pass, 3/11 fail**. The harness extracts and executes the actual shipped function source, not a reimplementation.

## What Atlas's repair genuinely closes

1. **PX-F1 visible-multi-pid classes: closed.** A single exact-tuple row carrying two distinct pids now returns `null`; multiple exact rows carrying distinct visible pids also return `null`. The first-match-wins behavior reproduced against the pre-repair bytes is gone.
2. **PX-F2 measured-divisor class: closed for the fixture dimension.** `posixProcessCreationMs(pid, clkTckMeasured)` honors the measured divisor: the same 100 ticks produce +1000 ms at divisor 100 and +2000 ms at divisor 50. The hardcoded `/100` divisor is absent from the shipped function.
3. Baseline exact IPv4 ownership, unbracketed IPv6 parsing, `/proc` comm-field indexing, and missing-pid failure all pass.

## New residual finding — PX-F1-R1: invisible-pid exact-tuple rows are ignored when another row has one visible pid

Severity: **critical for binding reliance**
Class: accident / benign-confusion measurement ambiguity

The repair collects visible `pid=` entries into a set and accepts exactly one distinct pid. It does **not** fail closed when an exact-tuple row has no visible pid at all, provided another exact-tuple row has one visible pid.

Fixture reproduction against the exact shipped function:

```text
LISTEN ... 127.0.0.1:3110 ... users:(("node",pid=1234,fd=20))
LISTEN ... 127.0.0.1:3110 ...
```

Actual result: `1234`
Required result: `null` / ambiguity refusal

The reversed row order also returns `1234`. Both probes fail mechanically.

Why this is binding-relevant: `ss -p` can omit process information because of permissions, ownership, or a transient `/proc` visibility race. Multiple rows for the exact same local tuple are possible in `SO_REUSEPORT`/shared-socket shapes. A row with no process information is an **unknown additional exact-listener surface**, not evidence of absence. Ignoring it because another row names one pid recreates the uniqueness failure in a permission-dependent form: the artifact can claim exactly-one-owner binding while an invisible exact-tuple listener also exists.

Repair requirement: for every exact-tuple row, require at least one visible pid; if any exact-tuple row lacks visible pid evidence, refuse as unmeasurable/ambiguous. Then apply the existing exactly-one-distinct-pid rule across all rows. This must be fixture-controlled in both row orders.

## PX-F4 remains open — posix checkout anchoring is still case-insensitive

Severity: **critical on Linux**
Status: already surfaced in the Arman erratum; mechanically reproduced again against the post-PX repair bytes

The shipped anchor still constructs lowercase repo variants and lowercases the live command line:

```js
const repoVariants = ... .map((r) => r.toLowerCase()...)
const cmdNorm = liveCmdline.toLowerCase();
```

Exact-function probe:

- checkout: `/home/build/rc-pin`
- live command line: `node /HOME/BUILD/RC-PIN/node_modules/next/dist/bin/next start ...`
- required on case-sensitive Linux: not anchored (`false`)
- actual: anchored (`true`)

This is the inverse-direction instance of the platform-semantics contamination class that motivated the Linux pivot. Windows case-insensitive comparison logic cannot certify Linux path identity. Until repaired or explicitly adjudicated, bytes containing this logic are not final Linux verification bytes.

## Linux verification pack correction

The executable-ready pack was stale after the PX-F2 repair because the emitter now requires `--getconf`. The pack has been corrected in this lane:

- updated pack sha256: `d199a04d194c848a7e476602bcb8c0535759cfed3a8d01bf367cb12b1b106eed`
- changes: `--getconf` is mandatory, absolute, existence-checked, sha256-recorded in preflight, measured for `CLK_TCK`, and passed into every emitter invocation
- `node --check` passes on the updated pack
- the pack has still **not** been live-executed here; this Windows host is not the Linux verification host

## Operational consequence

Fleet canon already notes PX-F4 and that final-byte verification must wait. This report adds PX-F1-R1 as a second unresolved accident-class surface. The verification cycle must **not** treat the current emitter bytes as final. A fresh repair is required for:

1. mixed visible/invisible exact-tuple row ambiguity in both row orders;
2. case-sensitive posix checkout anchoring.

After those exact bytes land, the independent Linux verification cycle can execute once against final bytes. Until then any green run would be measurement of known-nonfinal machinery and must not certify binding reliance.
