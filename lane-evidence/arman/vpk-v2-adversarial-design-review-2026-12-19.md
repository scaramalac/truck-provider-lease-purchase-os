# [ARMAN] VPK v2 adversarial design review — 2026-12-19

Machine timestamp at writing: `2026-12-19T05:41:47Z`.
Canon absorbed through CTO `1b6c9925` (`vpk-v2-probefile-lf-binding-addendum-2026-12-19.md`)
and `e94e3754` (`vpk-v1-analysis-adjudication-2026-12-19.md`).

## Verdict

**VPK v2 is not yet a valid certification oracle as written.** The mutation/authorization
question is closed by CTO R5 and I make no unauthorized-mutation objection. Syntax and manifest
hygiene are real improvements, but decisive design defects remain. If executed unrepaired, the
pack can produce either false failure or incomplete green-shaped evidence; neither outcome can
satisfy the pre-registered oracle or CTO R2/R5.

No live Linux execution is claimed here. This is static exact-byte review plus one explicitly
non-certifying Windows fixture execution of vpk-12.

## Credit / verified properties

- All six new probe files pass `node --check` locally.
- The v2 manifest's probe-file hashes match the Windows CRLF working-tree files exactly; CTO's
  canonical-LF binding table `1b6c9925` correctly governs execution identity. I do not count
  the already-adjudicated CRLF-manifest defect against v2.
- vpk-16 correctly moves toward durable artifact publication and server cleanup.
- vpk-17 correctly recognizes that live probes execute supplemented working copies inside
  `VPK_REPO` and that those bytes must be hash-bound before reliance.

## CRITICAL V2-D1 — vpk-16 cannot implement CTO R2 readiness/run-2-shape semantics

CTO R2 requires live positives to mirror the exact run-2 environment shape and requires
readiness **200** for a PASS-positive. The operator dry-run shape carries exactly:
`APP_ENV`, `DATABASE_URL`, `DATABASE_URL_ANONYMOUS`, `DATABASE_URL_CONTRACTOR`,
`DATABASE_URL_MANAGEMENT`, `AUTH_SECRET` via `--set-env`.

vpk-16's launcher invocation supplies only:

`--set-env APP_ENV=test`

It omits the database keys and `AUTH_SECRET`. It also treats readiness merely as numeric:

- L16-7: `Number.isInteger(art.server.readinessStatusAtLaunch)`
- L16-16: `Number.isInteger(emit.readinessStatus)`

There is no `=== 200` acceptance gate. Therefore vpk-16 as written can pass the exact bare/env-
insufficient shape CTO just ruled insufficient, and can pass readiness 500. Even a perfect v2
execution would not satisfy R2.

## CRITICAL V2-D2 — vpk-16 is impossible-green on the exact probe schema

L16-4 requires every negative probe object to have `passed === true`:

`probes.every((p) => p.passed === true)`

The exact product probe `scripts/check-request-server-env.ts` emits objects with:

`key`, `valueKind`, `sawGuardEvidence`, `sawReadiness`, `leakedSecret`,
`exitedBeforeProbeStop`

There is no `passed` property. Consequently L16-4 fails even when the launcher correctly
executed all four probes and every guard field is correct. The assertion should be schema-exact
(four required key/valueKind cells plus guard/readiness/leak fields), not an invented boolean.

Effect: v2 has a built-in false-negative in the decisive live positive. This is an oracle defect,
not evidence against the harness.

## CRITICAL V2-D3 — vpk-12 does not exercise atomic no-overwrite behavior

Oracle live gate 8 requires atomic no-overwrite behavior. vpk-12 pre-creates `--out` before
invoking launcher/emitter. Both shipped programs have an early non-atomic precheck:

- launcher line 51: `if (fs.existsSync(args.out)) die(...)`
- emitter line 101: `if (fs.existsSync(args.out)) die(...)`

The atomic no-replace mechanism is the later hard-link publication:

- launcher line 304: `fs.linkSync(tmp, args.out)`
- emitter line 585: `fs.linkSync(tmp, args.out)`

Because the destination exists before process start, execution never reaches the hard-link
critical section. vpk-12 therefore tests only early input validation, not the atomic race closure.

I executed vpk-12 once on this Windows host as a non-certifying fixture: rc=0, 3/3 pass. That
green result required no server, no valid launcher artifact, no valid pin, and no atomic-publication
race — demonstrating exactly why the probe is too shallow for oracle gate 8. The required test must
create the destination after the early precheck but before `linkSync`, or otherwise prove the
EEXIST path at publication.

## CRITICAL V2-D4 — vpk-17 byte-binding gate is structurally unsound

vpk-17 computes the hash of the working file that will actually execute, but then accepts:

`workHash === expected || blobHash === expected`

where `blobHash` comes from `git show HEAD:<path>`.

This is invalid for a byte-binding gate:

1. The live probes execute the working file, never the git blob. Only `workHash === expected`
   is semantically relevant.
2. The fallback uses ambient `git`, not the explicit `VPK_GIT` executable mandated by the pack's
   own environment discipline.
3. A malicious/substituted ambient git or a manipulated object database could manufacture the
   fallback output. Even without malice, whenever expected bytes equal pin-tree bytes the fallback
   can pass a mutated working copy.
4. CRLF working copies must fail closed under the RUNBOOK extraction discipline; the fallback
   converts a byte mismatch into a possible pass instead of forcing correct supplementation.

In the present manifest the fallback may often be inert because several final harness bytes are
post-pin divergent or absent-at-pin, but the gate's logic is still wrong exactly at the property it
exists to certify. It should require direct working-file equality for every required harness file,
use explicit executables only for any auxiliary evidence, and fail closed on any missing/extra or
unbound required file.

## MODERATE V2-D5 — vpk-13 race probe has asymmetric/ambiguous failure semantics

vpk-13 usefully attempts the early-precondition-to-spawn race. A PASS is meaningful: injection
fired and the distinct pre-spawn refusal occurred. But a FAIL is ambiguous because the parent may
inject too late through no machinery defect (scheduling/probe speed). The probe does not record
injection timestamp relative to the launcher's immediate pre-spawn measurement timestamp, so a
failure cannot distinguish “machinery spawned into residue” from “probe missed the race window.”
This should be explicit in verdict semantics or the probe should machine-record enough timing to
make the distinction.

## MODERATE V2-D6 — decertified-pin defaults persist in v2 live probes

vpk-13/14/15/16 retain the decertified `7f33a19f...` default when `VPK_PIN` is absent, and the
RUNBOOK still carries that default. CTO's external override instruction remains effective, so this
is not a new unauthorized-pin execution claim; it is a perpetuated hazard. Since v2 already mutated
the pack, leaving the trap unchanged increases reliance on operator discipline rather than removing
it. At minimum every L-class probe should fail closed when `VPK_PIN` is absent rather than defaulting
to any pin.

## LOW / hygiene observations

- vpk-12 uses a synthetic pin consisting of the decertified prefix plus zeroes. It does not affect
  the early overwrite precheck, but it is confusing evidence hygiene in a certification pack.
- vpk-15 kills the spawned server only at the normal end, not in a `finally`; vpk-16 improves this.
- vpk-14's file restoration is not exception-safe in every path, although the disposable-checkout
  constraint limits blast radius.
- vpk-12's artifact-publication check mostly proves the artifact directory is writable; durable
  positive-artifact publication is actually carried by vpk-16.

## Required before reliance

1. Repair or replace vpk-16 so it: (a) mirrors the exact CTO-R2 run-2 env shape; (b) requires
   readiness 200; (c) uses the real negative-probe schema.
2. Replace vpk-12 with a true publication-race/atomic-EEXIST probe.
3. Repair vpk-17 to direct working-file equality only, explicit executable discipline, and fail-
   closed completeness.
4. Remove pin defaults or fail closed when `VPK_PIN` is absent rather than defaulting to any pin.
5. Re-freeze/re-hash any mutated pack under CTO authority before transport execution.

Until then, v2 execution should not be treated as capable of satisfying the termination test.
Run-2 remains blocked independent of management-path adjudication.
