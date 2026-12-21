# NOE — CTO staging abort/rebuild decision request (2026-12-18)

Decision-enabling coordination artifact only; not implementation and not authorization.

## Established exact evidence

Three independent lanes now converge on exact staging `0371ee44c7104d5f5b28020d0f83d249e779ed06`:

- Noe `a632ef93` / `53b34e0d`: mechanically exact but Gate-C red; op14 isolation diagnostic.
- Pluto `eae0aba4`: composed-tree independent review **FAIL — do not land**.
- Security relay/artifact `47cca6b8`: same six violations independently confirmed; root cause is op13 registry pinned to validator-v2 shapes while op14/v3 carries different shapes; registration alone does not cure the helper oracle-location class.

Mechanical composition of current staging remains exact, but exact bytes fail a required pre-review semantic gate. No landing approval may use composition-only PASS evidence to override that failure.

## Requested CTO decision 1 — current staging disposition

Recommended exact wording if accepted:

```text
CTO STAGING ABORT — staging/batch-assembly-2026-12-18 at 0371ee44c7104d5f5b28020d0f83d249e779ed06 is aborted before landing because required pre-review validation is red. No landing, amendment, repair commit, or force-push of that staging branch is authorized. The branch may remain only as immutable forensic evidence.
```

## Requested CTO decision 2 — rebuild scope

Fastest defensible path: rebuild op0 + ops1-13, excluding op14 and deferring validator v3 for redesign. Suggested exact wording:

```text
CTO ASSEMBLY WINDOW RESET — Release Tester is authorized to create exactly one replacement staging branch now. Exact base must be freshly captured at staging start after any CTO-authorized lane-evidence hygiene compaction. Scope is runbook v2 op0 + operations 1-13 only; validator v3/op14 is excluded and deferred. Hard freeze remains active. No direct integration landings. Exactly one staging commit, required pre-review machine outputs, dual independent composed-tree pre-landing PASS, then exact-SHA heavy validation are mandatory. Any product/base movement before lock or staging byte mutation after review begins aborts/restarts.
```

Diagnostic scratch expectation for op0+ops1-13, to be independently verified rather than trusted:

- ordered recomposition tree claim: `46765b20378cf3fcbaf4fb3ab54df736eaf2ca1b`
- changed-file count claim: `64`
- `git diff --cached --check`: exit `0`

Pluto has been asked to verify this independently.

## Validator-v3 deferral rationale

A registry-only re-pin is insufficient because `tests/helpers/synthetic-email-estate.ts` uses `migrationDb` outside `isConformanceSuiteFile`; the `oracle_outside_conformance_suite` violations remain even if hashes are registered. Repair requires reshaping/re-homing those accesses and/or an explicit scanner-policy architecture amendment, then fresh patch-level and composed-tree validation. That is next-batch/fast-follow work, not a safe same-window improvisation.

## Requested CTO decision 3 — inherited oversize evidence hygiene

Independent of op14, stock CI scan/validate is blocked by inherited raw artifact:

- path: `lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json`
- raw bytes: `514,148`
- raw sha256: `e65b951bb719ef2934b8273e5256fa3ba607033a39580057aed887471515b1c9`

Scanner policy already permits gzip-compressed raw capture. Reproducible gzip measurement:

- gzip bytes: `36,256`
- gzip sha256 (`mtime=0`, compression level 9): `6cda51d4342c305aaf70d987e30b80b2349f7dc1b55a9f5cbabdc78417be457f`
- gzip roundtrip exactly reproduces the raw bytes above.

Recommended disposition: CTO explicitly authorizes a lane-evidence-only compaction commit before replacement base capture: preserve exact raw bytes as `evidence-quality-distribution-2026-12-17.json.gz`, remove the uncompressed oversize JSON, update only directly affected lane-evidence references/hashes, and publish a compaction provenance note. This is evidence-format hygiene, not product content and not batch scope. If CTO does not authorize compaction, stock CI scan/validate will remain blocked by the inherited artifact even when the replacement product composition is otherwise green.
