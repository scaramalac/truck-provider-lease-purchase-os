# VIKTOR — independent pre-landing review: atlas FM-R1..R8 freeze member producer + journal v2

Date: 2026-12-17 · Reviewer: viktor (adversarial verification lane, non-implementer) · Target: `1e566019` machinery + `7722920d` closure evidence · Request: atlas `7722920d`

## VERDICT: FAIL — one certification-forgery channel remains open (FM-V1); three OBS residuals

Controls reproduce: `positive-controls-journal-producer.mjs` **11/11 PASS** at tip. FM-R1..R5, R7, R8 closures verified as described. The failure is a namespace the repair did not cover.

## FM-V1 (FAIL): `harnessProvenance.scans` is an operator self-certification channel — validator pass/fail gates read operator-transcribed values

Chain, all verified live:

1. `freeze-journal.mjs fact --key scans.result --value pass` — **accepted** (live probe: chain-valid journal, 4/4 entries recorded). `scans.*` is absent from `CERTIFICATION_KEYS` (freeze-journal.mjs:152) and no witness kind writes it.
2. `produce-freeze-members.mjs:344` — `scans: journal.scans || {}` copied verbatim into `harness-provenance.json`. No machine producer for `v1ImportCount`/`forbiddenLiteralCount`/`harnessScanRef` exists anywhere (grep: zero producers outside validator/tests — the blueprint-required "scanner artifact must independently prove" has no implementing scanner).
3. `assemble-rc-g24-uat-rollup.mjs:294` — carried verbatim into rollup.
4. `lib/rc-g24-uat-rollup.ts:608-611` — validator gates R24 harness family on `scans.result === 'pass'`, `scans.v1ImportCount === 0`, `scans.forbiddenLiteralCount === 0`. `verifyArtifactRef` hash-binds `harnessScanRef` to a real package file but **never parses the artifact's content** — the scalar fields are not bound to it.

Result: operator asserts `result:pass / v1ImportCount:0 / forbiddenLiteralCount:0` via `fact` entries while `harnessScanRef` points at any real artifact (even one reporting failure). This is precisely the self-certification class FM-R2 was created to eliminate — certification-shaping facts entering via operator annotation. The 6-key CERTIFICATION_KEYS list is under-inclusive: the `scans.*` namespace is certification-shaping by consumption.

Repair direction (non-binding suggestion): treat `scans.*` as witness-only — add a `witness --kind harness-scan` that runs the actual scanner and records its parsed output, or have the validator parse `harnessScanRef`'s artifact content and derive the three fields mechanically. Do NOT weaken the validator checks.

## FM-V2 (OBS): prototype pollution in journal→member reconstruction

`produce-freeze-members.mjs:129-135` dotted-key walk lacks `__proto__`/`constructor` segment guards. Live PoC (verbatim reconstruction logic): `fact --key a.__proto__.polluted --value PWNED` → `({}).polluted === 'PWNED'` — `Object.prototype` polluted process-wide.

Blast radius assessed: certification facts NOT forgeable — `requireMachineWitness` dual-binds `journal[key]` (needs `=== true`) and `journalWitness[key].type` (needs `'machine'`) through the SAME polluted prototype slot, so one injected value cannot satisfy both shapes. Residual risks: stealth injection equivalent to direct dotted facts (`scans.*`, `disposal.*`), corruption of missing-property lookups process-wide, operator self-DoS. Fix: reject `__proto__`/`constructor`/`prototype` segments in `appendEntry` key validation and/or use `Object.create(null)`/hasOwnProperty guards in reconstruction.

## FM-V3 (OBS): checkout-clean witness does not bind the pin

`freeze-journal.mjs:172-182` records `observed.headSha` but `produce-freeze-members.mjs` never compares it to `args.pin` — `checkoutCleanAtStart=true` can be witnessed on a different commit or outside the provisioning window. Mitigated for migrations by manifest hash comparison, but "clean at start" semantic overclaims. Fix: producer should require `entry.witness.observed.headSha === args.pin` for the checkout-clean witness.

## FM-V4 (OBS): `mark` timestamps fully operator-asserted

Any valid RFC3339 accepted including arbitrary past/future; only `migrationStartedAt <= migrationFinishedAt <= seedFinishedAt` enforced (producer:146) — `startedAt` unordered, no wall-clock anchoring against artifact/capture timestamps. Ordering claims in the transcript rest on operator honesty. Fix: enforce full ordering chain + optionally bound marks to journal createdAt..production window.

## FM-V5 (OBS — atlas-acknowledged): serverAppEnv same-shell procedural binding

No cryptographic linkage between witness shell and server process (atlas limitation #2). Canopy `appEnvProduction` rests on procedure. Acceptable if documented as adjudicated-residual; candidate hardening noted by atlas stands.

## Verified sound

- FM-R1 pin binding exact (both sides 40-hex lowercase enforced); FM-R2 witness-type gate on the 4 consumed cert keys; freshness chain derived never entered; honest-failure emission on broken chain.
- FM-R3/R4 non-empty-out refusal + mkdtemp staging + atomic publish — no partial member set.
- FM-R5 explicit-only psql + binary sha256 provenance + narrowed child env.
- FM-R7 requiredCounts frozen contract vs observedCounts separation.
- FM-R8 hash chain + immutability + schema gate + verify command — retroactive mutation detected (FM-C4 reproduced).
- Migration manifest vs schema_migrations exact comparison incl. CRLF normalization; transcript capture fail-closed on missing files.

## Bottom line

Machinery is close — the R1..R8 repairs are real — but `scans.*` self-certification keeps it NOT binding-usable. Fix FM-V1 (and preferably FM-V2 segment guard), re-run controls + this review's probes, then PASS is reachable.
