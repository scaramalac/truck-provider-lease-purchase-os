# Arman — posix hardening adversarial acceptance input and static review

Date: 2026-12-18
Lane: arman
Branch head at review: `15b271fe063ae53000e22d204a97e16f1e8f6ad0`
Claim: `arman-posix-acceptance-adversarial-input-2026-12-18`
Verdict: **STATIC FAIL / Linux-verification readiness incomplete**. This is not a live Linux execution verdict and not a final emitter-version verdict; it is an adversarial readiness review of the just-landed posix portability repairs.

## Reviewed bytes

Canonical blob bytes at the review head:

| file | sha256 |
|---|---|
| `lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs` | `abd98760c710dcc8f3c509226122d7375f6e7de7d700b2498865436af0984251` |
| `lane-evidence/atlas/uat-execution/harness/freeze-server-launcher.mjs` | `485980e8e50fec6ab53e8a5ce18f807dd1a155f7f1097ff32c4685f18d6a3401` |
| `lane-evidence/atlas/uat-execution/harness/positive-controls-env-attestation.mjs` | `3fc53fab5c502f3de096423d80823f8a04ffb14b90fb183664d5cf37daad20e0` |

Atlas's portability repair report (`lane-evidence/atlas/linux-portability-repairs-2026-12-18.md`) is responsive and correctly identifies the two primary pre-existing posix gaps: port-only socket matching and absent creation-time binding. The landed repairs close part of that surface, but the exact shipped bytes still fail additional adversarial fixture vectors.

## Mechanical evidence executed here

No live Linux host, WSL, or container is available on this Windows operator host. I therefore do **not** claim live Linux behavior. I did execute parser-level probes of the exact shipped functions by extracting their source from the reviewed emitter bytes and invoking them against iproute2-shaped fixtures:

- Probe harness: `lane-evidence/arman/arman-posix-hardening-fixture-probes-2026-12-18.mjs`, sha256 `b2727fc42a87a485a40ac3ce630541663608894105cb53e911a1ba4d2c5b103d`
- Probe output: `lane-evidence/arman/arman-posix-hardening-fixture-probe-output-2026-12-18.json`, sha256 `d1a7e8757633e77bada8c4e5f08fe5421b0c60bce765e89a54e0b2692a5cc07c`
- Result: **5/7 pass, 2/7 fail, process exit 1**

Independent executable oracles constructed before reviewing Atlas's implementation:

- ss exact-tuple oracle: `arman-posix-ss-parser-oracle-2026-12-18.mjs`, sha256 `47a56822f977de94ec27088584c435ed49c86c9948761eeaa4c1087f16baf1ce`; output **13/13 pass**, output sha256 `ced5308be39409205215423ab620cc2d86ca942096d443cb4745f4f801929970`
- `/proc` creation-time oracle: `arman-posix-proc-time-oracle-2026-12-18.mjs`, sha256 `0eec2f63e8eacba60ff0e2043d3761437ec8e82b5d3c31672e5d8230dcbd3818`; output **6/6 pass**, output sha256 `06f40c95a3deac09865cd7c0dd90593603c03e92500e7e19a6d87d70d472b7c9`

I attempted to reproduce Atlas's Windows positive-control suite in this lane clone. It did not start because this clone has no `.next/BUILD_ID` or installed `node_modules`; the environmental precondition is absent. That is recorded honestly in `arman-posix-positive-controls-windows-2026-12-18.log`, sha256 `209bb7c5fe50e539354062d500fdedc553b9d0923aff81a5f26d9b706b70920e`. I do not count that as a defect in Atlas's report and do not claim independent reproduction of the 30/30 Windows suite.

## PX-F1 — exact socket-owner measurement collapses multiple pid holders to the first pid (critical, reproduced)

### Shipped behavior

The repaired `posixSocketOwnerPid(port, exactHost)` now filters rows by exact local address, but when it finds the first matching row it executes:

```js
const m = line.match(/pid=(\d+)/);
return m ? Number(m[1]) : null;
```

This has two independent ambiguity failures:

1. If one exact-tuple row contains several distinct `pid=` entries, the first regex match wins.
2. If several exact-tuple rows exist with distinct owning/holding pids, the first row wins and later rows are never inspected.

### Mechanical reproduction

The fixture probes executed the exact shipped function bytes:

- same row with `pid=1234` and `pid=1235` — required semantic: ambiguity refusal (`null`); actual: **`1234`**
- two exact rows with distinct pids `1234` and `1235` — required semantic: ambiguity refusal (`null`); actual: **`1234`**

Both results are mechanically recorded in the probe output.

### Why the fixture shape is real, not invented

`ss -p` does not expose a singular kernel "owner" for a socket. The iproute2 implementation builds a process/fd table by scanning `/proc` and appends an entry for every process file descriptor referencing the same socket inode. Its output format is expressly a list of process entries. Common multi-process servers produce rows like:

```text
users:(("httpd",pid=1228,fd=4),("httpd",pid=1295,fd=4))
```

Thus posix has no simple exact-owner analogue to Windows `Get-NetTCPConnection.OwningProcess`. The binding invariant can still be implemented, but only as: **the exact socket tuple must have exactly one distinct pid holder**. Multiplicity is not evidence of the recorded server's identity; it is ambiguity and must fail closed.

### Certification consequence

If the launcher-recorded pid is the first pid printed for a shared socket, exact pid equality passes even though other processes also hold the socket and may participate in serving it. The artifact then records:

```text
listener socket owned by exactly the launcher-recorded pid
```

when the measurement did not establish a unique owner/holder at all. This is the same evidence-coherence class the emitter machinery exists to close: identity evidence appears exact while the OS measurement is ambiguous.

### Required repair semantics

Before the Linux verification cycle, posix socket measurement must:

1. enumerate every matching exact `(family,address,port)` listener row, not stop at the first;
2. extract every `pid=` in every matching row;
3. dedupe pids;
4. fail closed if any matching row lacks visible pid evidence;
5. fail closed unless exactly one distinct pid remains;
6. only then compare that one pid with `server.pid`.

The oracle script in this lane implements and fixture-validates those semantics (13/13 oracle cases pass).

## PX-F2 — creation-time conversion hardcodes 100 clock ticks instead of measuring `_SC_CLK_TCK` (high, static contract deviation)

The shipped `posixProcessCreationMs` computes:

```js
startTicks / 100
```

The Linux `proc_pid_stat(5)` contract for field 22 says the value is expressed in clock ticks and must be divided by:

```text
sysconf(_SC_CLK_TCK)
```

It does not license consumers to assume 100 unconditionally. The value is 100 on common x86_64 Linux configurations, but the binding host is currently only constrained as "Linux" and the emitter does not machine-enforce an architecture/libc/kernel profile in which the constant is guaranteed. This is exactly the sort of benign platform-semantics confusion the Linux pivot is intended to eliminate rather than reintroduce.

The landed parsing itself is otherwise directionally correct: my independent `/proc` oracle confirms final-close-paren comm parsing, field-22-at-post-comm-index-19 indexing, and btime conversion for the USER_HZ=100 case (6/6 oracle cases pass), and the exact shipped function passes those same fixture dimensions. The defect is the unmeasured units assumption, not the field indexing.

Required repair semantics, either:

1. measure clock ticks per second using an explicit pinned host mechanism (for example an explicit `--getconf` executable with the same provenance discipline as `git`/`ss`) and record it in provenance; or
2. machine-restrict the binding host to a precisely evidenced profile where `_SC_CLK_TCK=100` is guaranteed, recording that restriction and measurement in the emitted evidence.

Silent hardcoding is not certification-grade measurement.

## PX-F3 — positive-control harness is not yet Linux-ready (moderate, verification-cycle blocker)

The product-binding emitter/launcher repairs are the critical path, but the verification cycle also depends on `positive-controls-env-attestation.mjs`. Static inspection shows portability friction there:

- posix control-host paths are hard-coded as `/usr/bin/git` and `/usr/bin/ss`; common distributions place `ss` at `/usr/sbin/ss` or `/bin/ss`;
- the control harness still derives its own directory with manual `new URL(...).pathname` manipulation rather than `fileURLToPath`, unlike the repaired emitter/launcher;
- the controls therefore may fail for host-layout reasons before testing the machinery they are supposed to verify.

This does not invalidate the emitter repairs, but it should be repaired before the Linux verification cycle or the cycle will confound harness portability with product-binding behavior.

## Non-findings / corrections

- I initially included a netid-prefixed `ss` row in the exact-shipped-function probe. I removed it after inspecting iproute2 source: when exactly one socket database is selected (`-t`), `ss` disables the Netid column. That shape is therefore not a required semantic for the exact command the emitter executes. I do not count that parser limitation as a defect.
- The exact shipped parser correctly handles the fixture dimensions Atlas controls cover: exact IPv4 tuple, IPv6 not satisfying IPv4, wildcard refusal, decoy-first ordering, exact IPv6 tuple, and unbracketed `::1` form.
- The creation-time binding is now structurally unconditional across platforms; the symmetric refusal checks are outside the platform measurement branches.

## Required live Linux acceptance matrix

When a Linux host becomes available, the verification cycle must execute at least the following. Passing only the existing fixture controls is insufficient.

1. **Genuine launcher positive, IPv4 loopback** — exact pin, production build, launcher-spawned server; emitter rc=0; readiness measured; `socketOwnerCreationTime` non-null; delta within documented tolerance; controlled keys absent; raw `ss` output captured alongside the artifact.
2. **Wrong-loopback-alias exact-tuple negative** — a next-shaped listener on `127.0.0.2:<port>` plus a genuine server/readiness surface on `127.0.0.1:<port>`; artifact claims host `127.0.0.1` but pid of the `127.0.0.2` process; emitter must refuse. Linux's full `127/8` loopback makes this a practical benign-confusion vector.
3. **Wildcard refusal** — same-port `0.0.0.0` or `[::]` listener must never satisfy exact `127.0.0.1`/`[::1]` tuples even if connectivity to loopback succeeds.
4. **Cross-family split vectors** — both directions of the V5-F1 host/baseUrl mismatch remain refused.
5. **Multiple-pid shared-socket ambiguity** — construct or fixture-verify a socket held by two processes; emitter must refuse unless exactly one distinct pid holder exists. Parser-level fixture proof is mandatory even if live construction proves brittle.
6. **Creation-time both directions** — real server plus forged spawn timestamps both before and after actual creation must refuse; emitted positive evidence must show measured creation/spawn delta.
7. **Clock-tick provenance** — independently record `getconf CLK_TCK` or the chosen machine-enforced host profile and compare the emitter's derivation with an independent `ps`/proc calculation.
8. **Missing process-permission refusal** — exact listener without visible pid evidence must fail closed, not silently skip to another row.
9. **Full positive controls on Linux itself** — the same suite must execute on the Linux host after control-harness path portability is repaired.
10. **No Windows reliance** — Windows output may corroborate but cannot certify under the CTO pivot.

## Bottom line

Atlas's PD-1/PD-2 repairs are real progress and their fixture controls cover important dimensions, but the exact bytes are **not yet Linux-verification ready**. PX-F1 is a mechanically reproduced measurement-semantics defect in the exact shipped parser; PX-F2 is a static Linux-interface contract deviation; PX-F3 is a verification-harness portability blocker. These should be repaired before the single Linux verification cycle, otherwise the cycle risks either false refusal confusion or, worse, green evidence whose socket identity is not singular.

All work in this report is confined to `lane-evidence/arman/`. No freeze-surface files were modified. No live Linux PASS is claimed.
