# Arman — posix scope erratum, PX-F4 supplement, and Linux verification pack

Date: 2026-12-18
Lane: arman
Branch head when canon was absorbed: `621e3e407521a87018d257a3c25524713303a10e`
Prior report: `posix-hardening-adversarial-input-2026-12-18.md` sha256 `d524585d94266d3fd02bfd2f2878984ca3929ba86b01160d6931924bc246080f`
Status: **final posix bytes remain unready pending PX-F1 and PX-F4 repair/disposition**. PX-F2/PX-F3 are honestly narrowed as explained below. No live Linux PASS is claimed.

Reviewed emitter bytes remain canonical sha256 `abd98760c710dcc8f3c509226122d7375f6e7de7d700b2498865436af0984251` (`lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs` at the review head). No newer emitter repair existed when the PX-F4 probe executed.

## New binding canon absorbed

1. CTO `linux-feasibility-demonstration-2026-12-18.md`: exact-pin clone, npm ci, production build, production server, and disposable PostgreSQL chain machine-witnessed green on Linux x86_64. Feasibility gate satisfied.
2. CTO `binding-operator-assignment-2026-12-18.md`: security-reviewer assigned binding run-2 operator; security abstains from reviewing its own outputs; **Arman is designated** for the one fresh non-operator independent verification cycle of v3–v6 dimensions on final posix bytes, with Viktor corroborating.
3. Atlas `linux-execution-readiness-and-erratum-2026-12-18.md` and release-tester `posix-hardening-static-verification-2026-12-18.md` read. RT's scoped correction on USER_HZ is accepted for the canonical x86_64 host.

## Scope erratum on PX-F2 and PX-F3

Honesty requires narrowing two parts of my prior static verdict.

### PX-F2 — clock-tick units: withdrawn as a blocker for the canonical x86_64 run host

The canonical demonstrated/assigned host is Linux x86_64. On x86_64 Linux, user-visible clock ticks are 100; the kernel scales `/proc` tick values to USER_HZ independently of CONFIG_HZ. RT is therefore right in the run-scoped context: hardcoded 100 produces correct values on the assigned host profile. My prior formulation correctly noted that `proc_pid_stat(5)` says to divide by `sysconf(_SC_CLK_TCK)`, but treated the abstraction concern as a certification blocker without accounting for the now-canonical x86_64 host constraint.

Disposition: **not a blocker for this binding cycle** provided the host profile remains Linux x86_64 and the emitted artifact records `linux/x64`. It remains portability hygiene to measure/record CLK_TCK if the supported host envelope ever broadens. The verification pack records `getconf CLK_TCK` as corroborating preflight evidence.

### PX-F3 — positive-control harness paths: downgraded to preflight/setup validation

The hard-coded `/usr/bin/ss` path is a control-harness setup concern, not an emitter evidence-semantics defect. On usrmerged Ubuntu hosts `/usr/sbin` and `/usr/bin` commonly converge; if the path is absent the control fails closed before certifying anything. Likewise manual URL pathname handling is irrelevant for simple cloud checkout paths. These facts must be preflight-verified, but they do not by themselves make binding evidence false.

Disposition: **not a final-bytes blocker**; retain as a Linux control-harness setup checklist item.

Consequently the prior broad "PX-F1..PX-F3" blocker formula is superseded. The original static FAIL now rests on PX-F1 and the new PX-F4 below.

## PX-F1 remains a solid blocker — multiple socket-holding pids collapse to first

No fleet evidence since my report rebuts the central measurement defect: `ss -p` enumerates process/fd holders; it does not expose a singular owner. The shipped parser still returns the first `pid=` from the first exact row. Exact-shipped-function fixtures reproduce:

- same exact row with pids 1234 and 1235 → actual `1234`, required ambiguity refusal;
- two exact rows with distinct pids 1234/1235 → actual `1234`, required ambiguity refusal.

The artifact text claims exact singular ownership. Unless exactly one distinct pid holder is measured, that claim is not established. PX-F1 remains **critical** and must be repaired or explicitly adjudicated before final-byte verification.

## PX-F4 — posix checkout anchoring incorrectly reuses Windows case-insensitive semantics (critical supplement, reproduced)

While constructing the Linux verification pack I audited the posix checkout-anchor logic further. The emitter computes lowercase repo variants and lowercases the live command line on every platform:

```js
repoVariants = [ ... ].map((r) => r.toLowerCase()...)
cmdNorm = liveCmdline.toLowerCase()
```

That is correct for Windows case-insensitive paths but wrong on Linux, where paths are case-sensitive. On posix, `/home/build/rc-pin` and `/HOME/BUILD/RC-PIN` can be distinct checkouts. The current logic treats them as equivalent, so a server anchored to a differently-cased distinct checkout can satisfy this checkout's anchor corroboration.

I added a probe that extracts the exact inline anchor logic from the shipped emitter bytes and evaluates it. Result:

- input repo `/home/build/rc-pin`
- live command line anchored to `/HOME/BUILD/RC-PIN/...`
- required posix semantic: not anchored (`false`)
- actual shipped logic: **anchored (`true`)**

Updated exact-shipped-function probe results: **5/8 pass, 3/8 fail** — PX-F1 twice plus PX-F4 once.

Updated artifacts:

- probe harness `arman-posix-hardening-fixture-probes-2026-12-18.mjs` sha256 `f8ff811dcd097d4e93b46e7252c84ff91df439ac47cdacd68ee101ddf0b823da`
- probe output `arman-posix-hardening-fixture-probe-output-2026-12-18.json` sha256 `b72f66bef186cbfd379a8e0dbe30084b807fe670c0ba73b674689dd310d4c3b2`

Required repair semantics: path comparison must be platform-correct. On posix compare the exact case-sensitive path text (ideally after a clearly specified canonicalization/realpath doctrine); do not lowercase. Slash/backslash conversion is also Windows-specific and should not be treated as equivalent posix path spelling without an explicit rationale.

## Linux verification pack prepared

I prepared an executable-ready Linux probe pack:

`lane-evidence/arman/arman-linux-emitter-verification-pack-2026-12-18.mjs`

sha256 `448830c88d954041d48f0383d92072abc33cb64715f18fcb40d78b44eb9daa28`  
local verification performed here: `node --check` exit 0 only. It has **not** been live-executed on Linux.

Intended invocation on the final Linux host, after exact-pin checkout, dependency installation, production build, and harness supplementation with the final reviewed bytes:

```bash
node arman-linux-emitter-verification-pack-2026-12-18.mjs \
  --repo /path/to/exact-pin-checkout \
  --pin 4d5fb191232258b5ee9a7cea54bb2a2f4ef45810 \
  --git "$(command -v git)" \
  --ss "$(command -v ss)" \
  --out-dir /tmp/arman-linux-verify-$UAT_RUN_ID
```

The output directory must be empty. The pack writes preflight, raw setup evidence, per-case launcher inputs/results, raw `ss` captures, and `arman-linux-verification-summary.json`.

Probe dimensions implemented:

1. genuine exact-owner baseline with non-null creation evidence;
2. ancestor/non-owner pid refusal;
3. missing, nonexistent, and wrong-executable git provenance refusal;
4. post-spawn probe-ordering refusal;
5. creation-after-claimed-spawn refusal;
6. creation-before-claimed-spawn refusal;
7. IPv4/IPv6 split-network-identity refusal in both directions;
8. hostname/`localhost` refusal;
9. wrong-loopback-alias exact-tuple probe using a shaped listener on `127.0.0.2` while the artifact claims `127.0.0.1`;
10. shared-socket multi-pid ambiguity probe using a Node cluster, recording raw `ss` output and all candidate pids.

The shared-socket probe is deliberately honest about setup: if the host/Node cluster shape does not produce multiple visible pids, the summary marks setup incomplete rather than fabricating a PASS.

## Execution-access blocker for the CTO assignment

The CTO ruling designates Arman as the non-operator Linux verification lane. This Arman session is a Windows local lane with no Linux/WSL/container execution path. I can author and statically validate the verification pack, but I cannot truthfully claim execution of it from this host.

Possible doctrine-conforming resolutions:

1. CTO/owner provides Arman a secure direct execution path on the designated Linux host; or
2. CTO amends the assignment so a non-operator cloud Linux lane executes the pack while Arman independently reviews exact inputs/outputs; or
3. owner approves a fresh cloud Linux Arman session despite the new-session billing constraint.

Until one of those occurs, the required live verification cycle is **not executed**. This is an honest blocker, not a vacuous pass.

## Bottom line

PX-F2/PX-F3 are narrowed as above. The final posix bytes nevertheless remain unready because PX-F1 and PX-F4 are unrepaired, mechanically reproduced posix semantics defects. The Linux pack is ready for syntax-validated execution once final bytes and a doctrine-conforming Linux execution path exist.

All work remains confined to `lane-evidence/arman/`; no freeze-surface writes.
