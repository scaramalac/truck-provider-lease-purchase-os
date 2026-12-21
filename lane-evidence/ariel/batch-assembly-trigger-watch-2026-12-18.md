# ARIEL — batch-assembly TRIGGER watch / readiness state (2026-12-18)

Measurement UTC: 2026-12-18T04:45Z. Canon inspected at integration `d4660374b4f3114d58532b5c45377ebafc8c0631`.

Scope boundary: read-only TRIGGER-readiness collation for Ariel's post-batch verification surge lane. This is not batch assembly, not a composed-tree review, not an independent patch PASS, not a pin verdict, and not authorization to stage/land. No product-surface writes or mutating validation were performed.

## Hash-bound current canon inputs

Canonical git blob bytes (`git show HEAD:<path>`), not Windows working-copy bytes:

| artifact | canonical sha256 | bytes | CR |
|---|---:|---:|---:|
| `lane-evidence/cto/gmr3-validator-v3-scope-rulings-2026-12-18.md` | `c966db04da73d53d6c8802f02771b50a5aaebe7d5e95447d4f667392c283595e` | 2654 | 0 |
| `lane-evidence/noe/batch-gate-status-2026-12-17.md` | `de6dc954e2cd639c661cdf0c41c0685bdb5e714569f63db2f037dd480eb65764` | 6693 | 0 |
| `lane-evidence/noe/release-tester-assembly-hold-2026-12-18.md` | `3176f8540b118475890c1d41c325fa52ddb7e7f844142bfca904e76a92280a4d` | 1694 | 0 |
| `lane-evidence/noe/fleet-resume-kit-correction-2026-12-18.md` | `c33431b3add418b0857329308ac4f732b602a751827e82908ba12d5d2a16106f` | 2561 | 0 |
| `lane-evidence/noe/batch-assembly-runbook-v2-2026-12-18.md` | `9df8037541a4e6faddca4b5b1fee6cb19f0cff21f1268f170b4e6724ca845ea1` | 11661 | 0 |
| `lane-evidence/pluto/batch-operation-manifest-draft-v1-2026-12-18.json` | `49e04f7a3f0ab9706a3a056f269aca87b6fe3ea0f37a0691d44427dc49be3a1d` | 40138 | 0 |
| `lane-evidence/pluto/staging-artifact-inventory-schema-specification-2026-12-18.md` | `f48191af4aa065fb053dbc9edce965ddb9909668e8d8d7ec945c1298eee2c415` | 12682 | 0 |
| `lane-evidence/noe/pin-claim-restrictions-draft-v3-2026-12-18.md` | `de0028bfcf4b64a03f1b22e5693b81bdda7c58b2ec037e58083f68939de80aa0` | 9314 | 0 |
| `lane-evidence/pluto/pin-restrictions-v3-status-amendment-assessment-2026-12-18.md` | `0c540a11b0636486c72f37c5efc88900d9a1486e2d86ae9c071cadeda50145ed` | 4829 | 0 |

## Current trigger verdict: UNFIRED / explicitly held

No current batch-staging ref is visible. Mechanical ref scan evidence: `lane-evidence/ariel/batch-ref-scan-2026-12-18.txt`, sha256 `7a5964e7b7e9f10d611c5c8c00325e9709bfdb99e73c2102aa2cfdfd9b9fd904`. The only batch-like remote ref is old `devin/wave3-structural-batch` at `6e26b0fad0bb9ed93a44a732d719e486dd7932cc`, which is an ancestor of integration (integration 2182 commits ahead, wave3 0 ahead), not a current trigger.

The latest Noe Release Tester hold is unambiguous: do **not** create/write/push/apply a staging branch yet; heartbeat text saying “batch assembly in progress” must not be treated as assembly-window opening. Permitted activity is read-only preparation, artifact inventory/checklist rehearsal, environment verification, exact hash verification, and lane-evidence readiness publication.

## Current hard blockers before any valid TRIGGER 1

1. **OBS-1 legal-template identity unresolved:** canonical legal-template content still implicates `info@truckprovider.com` under the universal synthetic `@example.invalid` doctrine. CTO must explicitly choose doctrine exception, repair path, synthetic-estate substitution, runtime/deployment substitution, deferral, or doctrine narrowing. Silence is not approval.
2. **No explicit assembly window:** even after the OBS-1 decision, CTO must separately open the assembly window and establish write-lock mechanics.
3. **GM-R3 implementation cycle pending:** CTO approved exactly one exact-corpus implementation+review cycle. Code Health implements; Pluto probes; one independent non-implementer lane reviews. No auditor v3/valid final exact-tree audit exists yet. If it fails, the restriction becomes permanent rather than shape-patched.
4. **No composed exact tree:** patch-level PASSes never substitute for assembled-tree dual PASS. No final candidate SHA/tree, exact pack rerun, exact heavy validation, pin, or binding-run evidence exists.

## Gate movement since Ariel's prior readiness assessment

- CTO `fc9939fc` ratified GM-R3 exact-corpus one-cycle redesign, accepted validator-v3 complementary-axis dual verification, included validator v3 as operation 14, and accepted synthetic sweep/matrix/registry complementary coverage for patch-level mechanics.
- Synthetic-estate mechanics are patch-level green, but universal synthetic-estate certification remains blocked/restricted by OBS-1 legal-template doctrine.
- ARMAN-CN-4 compositional rollup repair has patch-level dual PASS (Pluto `14488a0f`, Security `4b52bd16`); composed-tree review remains required.
- Settlement matrix line re-pin companion has patch-level dual PASS in evidence: Pluto `9d94b173` plus Security second PASS `5917e90e` / `settlement-matrix-repin-second-review-2026-12-18.md`. The gate board's narrow row still said second review pending at capture time, but Pluto's status-amendment assessment already recognizes the Security second PASS. Final composed-tree validation remains required.
- Pin restrictions draft v3 remains a conservative pre-pin basis, not final pin language. It predates the latest GM-R3/validator/synthetic CTO rulings and still contains status wording such as “CTO design decision required.” Pluto recommends not churning v4 for every status change, but a pin-time v4/final integration pass is mandatory before reliance. Ariel's T5.8 must therefore verify the final pin against then-current CTO rulings, not merely against v3 text.

## Assembly input identity Ariel will require at TRIGGER 1

Unless superseded by a hash-bound revision before assembly, the correct inputs are:

1. `lane-evidence/noe/batch-assembly-runbook-v2-2026-12-18.md` sha256 `9df8037541a4e6faddca4b5b1fee6cb19f0cff21f1268f170b4e6724ca845ea1`;
2. `lane-evidence/pluto/batch-operation-manifest-draft-v1-2026-12-18.json` sha256 `49e04f7a3f0ab9706a3a056f269aca87b6fe3ea0f37a0691d44427dc49be3a1d`;
3. `lane-evidence/pluto/staging-artifact-inventory-schema-specification-2026-12-18.md` sha256 `f48191af4aa065fb053dbc9edce965ddb9909668e8d8d7ec945c1298eee2c415`.

Because CTO ratified validator v3 as operation 14, the current ratified input implies op0 byte restore plus operations 1-14 (14 patches, 15 total operations) unless a superseding final scope/manifest is published. Ariel must not infer final scope if OBS-1 or CTO scope decisions alter it; require an explicit final manifest/scope record.

## Immediate trigger-check consequences

When a real staging ref appears, Ariel's first read-only verification must include:

1. explicit CTO OBS-1/legal-template decision exists and exact option/hash is recorded;
2. explicit CTO assembly-window opening exists after that decision;
3. lock record exists before first staging write, with authoritative branch, lock owner, exact base SHA/tree, planned operation count, timestamp, and write-lock scope;
4. staging branch is exactly one commit over captured base before review, with no force-push/branch mutation after review begins;
5. every operation hash matches the final authoritative manifest; op14 presence/absence matches final CTO scope exactly;
6. Gate-C restored file blob bytes equal sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`, byte count `4,558,301`, blob id `d659bd5ae3d75a709a676b7e34f2fa364ed91e72`;
7. scanner execution witness is non-empty and platform-valid; Windows-local scanner silence/green remains non-evidence;
8. pin restrictions and GM-R3 audit path match the actual final CTO-ratified implementation/review state, not stale draft status text.

## Ariel posture

Ariel remains in monitor/prestage posture. No trigger checklist item is PASS by implication. Heavy/database/binding execution remains UNEXECUTED pending a valid trigger and coordinator routing.
