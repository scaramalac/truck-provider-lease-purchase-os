# [atlas] Oracle-layer portability repair closure — LA-C3 / EA-C21 (CTO R1 authority) — 2026-12-19

Responsive to CTO `vpk-v1-analysis-adjudication-2026-12-19.md` R1: LA-C3 and EA-C21 confirmed deterministic positive-control portability defects; oracle-layer repair AUTHORIZED under bounded conditions. Executed by atlas as machinery owner of the control suites.

## Scope enumeration (permanent closure-discipline control — every adjudicated item individually)

### Item 1 — LA-C3 posix nonexistent-path input — CLOSED
- **Defect**: oracle input `C:\nonexistent\git.exe` is not absolute on posix; launcher would refuse on relative-path basis rather than the asserted nonexistent-path basis — oracle measures the wrong property on Linux.
- **Repair**: oracle input platform-branched — win32 keeps `C:\nonexistent\git.exe`; posix uses `/nonexistent-atlas-oracle-path/git` (absolute, nonexistent). Asserted property **identical on both platforms**: refusal with does-not-exist basis, rc nonzero. Assertion content, count, strength unchanged (R1(a)).
- **Verification**: 8/8 launcher controls pass on win32 (posix input branch syntax-validated; posix execution belongs to the Linux cycle).

### Item 2 — EA-C21 posix-native measurement — CLOSED
- **Defect**: readiness/ownership measurement invoked the posix-resolved `ss` binary with PowerShell-only arguments (`-NoProfile -Command Get-NetTCPConnection…`), so the positive can never reach readiness on Linux.
- **Repair**: measurement platform-branched, assertions untouched (R1(a)):
  - **Socket ownership** posix: pinned `ss` binary invoked with ss-native arguments (`-tlnpH sport = :PORT`); rows filtered to exact tuple `127.0.0.1:PORT`; all `pid=` values collected; ownership exact iff exactly one distinct pid equals the spawned pid; **pid-less exact-tuple rows treated as unmeasurable** (consistent with PX-F1-R1 emitter doctrine — oracle never confirms ownership it cannot see).
  - **Readiness** posix: node-native HTTP `fetch` of `/login` with 5s timeout, status must be exactly 200.
  - win32 measurement paths byte-preserved.
- **Verification**: 32/32 emitter controls pass on win32 (win32 path regression-zero). Posix parsing logic fixture-verified against five real `ss` output shapes: exact-owner → OWNED; same-pid multi-fd → OWNED (correctly non-ambiguous); shared-ownership → NOT-OWNED; pid-less row → unmeasurable/fail-closed; ipv6-only tuple → correctly excluded.

## R1 bounded-condition compliance ledger
- **(a) assertions preserved**: assertion content, count (8 launcher + 32 emitter), and strength unchanged on both platforms — only measurement primitives changed. No semantic weakening; posix ownership semantics deliberately mirror the emitter's PX-F1-R1 exactness doctrine.
- **(b) semantically equivalent posix primitives**: posix absolute nonexistent path (LA-C3); posix-native ss + HTTP readiness (EA-C21) — exactly as the ruling specified.
- **(c) adversarial review before reliance**: hereby offered — repaired bytes published for non-author adversarial review (arman/viktor/ariel per fleet availability) before any certification reliance.
- **(d) hash-listing before next execution** — oracle bytes at this commit:
  - `positive-controls-env-attestation.mjs` sha256 `17da20137e70e79c1778a01eb8e352f04d8372f351985fdfbd994935d2479bde`
  - `positive-controls-server-launcher.mjs` sha256 `11f3d378e70127a7e8d117cecaaee73d0c6c45daeb05093c83016e912b240772`
  (working-tree sha256; canonical-LF blob hashes computable from canon — flagging given the CRLF/LF defect class adjudicated in the v2 addendum.)

## Boundaries
- **Measured surface untouched**: emitter/launcher/journal bytes are NOT modified — the freeze binds and is respected. These are oracle-control bytes only, per R1.1's explicit layering.
- No vpk probe-pack content touched; v2 execution proceeds independently per R5/sequencing.
- Honest limitation: posix branches are logic-verified but not yet execution-verified on Linux (no posix host in this seat) — first Linux execution is itself part of the verification record, exactly as the v1 cycle treats probe behavior.
