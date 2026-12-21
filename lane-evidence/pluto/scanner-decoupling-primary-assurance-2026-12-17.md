# PLUTO PRIMARY ASSURANCE — scanner decoupling precondition (2026-12-17)

**Decision: CONDITIONAL PASS for scanner decoupling.** The unresolved scanner weakness does **not** block the primary batch's security or financial integrity claims, provided the restricted/deferred claims below are recorded explicitly and all non-scanner batch gates remain binding. Scanner hardening is deferred to the fast-follow batch and must not be represented as certified in the primary pin record.

This is assurance about scanner decoupling only. It is not batch assembly approval, not a pin-cut approval, not production authorization, and not a verdict on scanner v27 evasion coverage.

## Hash-bound inputs

Input integration tip while reviewed: `955e7bf428eed629b0fe8e91e535eb3f98653454` (lane-evidence claim commit; product-tree content unchanged by that commit).

| input | exact identity |
|---|---|
| management/CTO assurance precondition | commit `1bec45c9cf2552f6b89ccc19d5cf6e8ea051ab1e`; `lane-evidence/cto/management-directive-2026-12-17-canon.md` sha256 `6a4295992f68ca2cb083fcc45244b30b3b9da51a1a14dd5d30f1c78528bfaa36` |
| scanner v26 FAIL evidence | commit `8d8757532bb61c4c3b06b6574fc3d8eff98f5161`; current review-file sha256 `5bb8a46fa422cb6bd402b66de3181602f5225ebefd2edeb06ceb6a99cd69de5a` |
| batch manifest candidate | `lane-evidence/noe/batch-manifest-candidate-2026-12-17.md` sha256 `ac3144a3ca654ab0c7ea5f748952e02d0043644c42f621e38ea3a8f2006e152d` |
| current in-tree scanner | `scripts/evidence-dependency-scan.ts` sha256 `3a92d46cb2f23406924877745578367bca97598006acfe3c3dbf6e29b30e1598` |
| CI wiring | `.github/workflows/ci.yml` sha256 `1908e0602a291e0a077a49295f9471e46c21ed646e22917dd458ed143a154e22` |
| collector CLI | `scripts/integrated-validation-collect.ts` sha256 `bda124cc5188c74ab7392138383500ce26c12f41922c19a5bb86cd91cf5cd754` |
| independent pack validator CLI | `scripts/validate-integrated-validation-pack.ts` sha256 `6a5735e3d198266c873dfad3b721786617cdfc212ba28dea397f562d905288ea` |
| pack evaluator | `lib/integrated-validation-gate.ts` sha256 `0b657e6ad35d16846a47491a4ebfef5dc2580c2797c4a57cf6bf9cb192841170` |
| integrated validation registry | `lib/integrated-validation-manifest.ts` sha256 `934f2fe7bc5f44e2a500f9b28ea082c793d7da65d7514837531a384511744b9b` |
| host executors | `lib/integrated-validation-executors.ts` sha256 `66c4cbfdd68aa2844b44dfc1a7e2eaa943be614fc29d1824f9d7fb13c5f6787e` |
| scanner v27 fast-follow proposal | `lane-evidence/noe/product-evidence-boundary-scanner-hardening-v27-proposal-2026-12-17.md` sha256 `3d88dd9a1f660487e54f042adb79eaceab8e6b6f611c13ce74a5d52d3d989b12` |
| scanner v27 fast-follow patch | sha256 `2281e8eb24f105ecac3b0e366a1d044829bf41ca50b2200102d686e3921889ca` |

Primary batch artifact hashes independently recomputed from canonical blobs and matching the manifest where listed:

```text
IVC-R9..R11 repair: 8f1c06d05f5511c39e83a6a6fee503c2ef3f0ac06a40e3a284caa9b0d7833828
IVC cleanup surfacing amendment: ac1a82a9e748ea8b349268db108c1d7a48a7643a31f6031267f218861ea05916
settlement-overlap isolation: f84071c570cac96075bde5274332e39295acb2c564925f226687ff41e75bd679
migration EOL canonical v2: 2ebf418922c07f3c93427e6f08c1df9abfcc62094beed1cb0c69287a327cd3a3
migration-list CI wiring: 610e844bd3593583e1f2717c47f880cdb7ae1db017cbc3f1765beec22af22d56
Gate-C hash-only matching: 2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c
scan-373-only correction: e533b5cda229c661b250c10df89a42b78bc4ca41d45808b6595952b558f00ccf
RT-G24V-01 repair: 26d65d1d389a5cfb88d0391be219368992ebbdcd0b867e035193ff0c71e2eefb
synthetic-email sweep: 91a2ea7e56def3880585984f4a377955cc2b903fcdc9be7c63d20122e47bffa3
```

## Facts reproduced or inspected

1. Current integration scanner is schema `product-evidence-dependency-scan/v2`; local exact integration scan exits 0 with `findingCount: 0`. It is a narrow lane-evidence dependency scanner, not the hardened whitelist scanner.
2. v26 hardened scanner evidence was exact-patch reviewed and failed: schema v26 baseline had 471 source + 27 non-code = 498 files and exactly six deliberate collector findings; exact v25 `__defineGetter__` control was closed; direct `process.chdir('/tmp')` redirected `path.resolve(process.cwd(), 'innocent-looking.json')` to `/tmp/innocent-looking.json` with zero additional findings.
3. The integrated certification registry's security/financial probes are execution/evidence probes such as settlement double-entry integrity, escrow reserve integrity, RLS isolation, auth control-plane forced RLS, document/security boundary, migration integrity, and exact provenance. The scanner is not the runtime enforcement mechanism for any of those product invariants.
4. The integrated validation collector independently requires exact candidate SHA/tree binding, hash-bound authority/matrix inputs with expected sha256 values, registry-matrix drift reconciliation, full canonical probe inventory in certification mode, positive/negative controls, nonvacuity evidence, artifact hash recomputation, output containment, atomic staged emission, and clean-worktree verification.
5. The independent pack validator recomputes artifact bytes itself, does not trust pack-carried verdicts, fails closed on absent/incomplete/vacuous/stale/wrong-SHA/hash-mismatched evidence, and machine-records non-goals: no legal approval, production readiness, deployment authorization, live external transactions, provider compatibility, customer-data readiness, or operational security approval.
6. The `product-evidence-surface-separation` integrated probe uses `git ls-tree` at the exact candidate to detect lane-evidence tree contamination. It is independent of `scripts/evidence-dependency-scan.ts` and does not consume the scanner's output.

## (a) Effect on primary-batch security/financial integrity claims

**No direct effect.** The unresolved scanner weakness is in validation-infrastructure static analysis. It does not execute in the application runtime, does not implement settlement/accounting logic, does not enforce RLS/auth/document/database boundaries, and is not a producer of financial or security mutations. Omitting scanner hardening from the primary batch therefore does not weaken any product-runtime security or financial invariant.

**Bounded indirect effect.** Scanner weakness reduces machine assurance that validation/test code cannot construct opaque evidence inputs through runtime-capability mutation or process-global state manipulation. That indirect evidentiary risk is real, but it is not amplified by decoupling: the weak in-tree scanner already exists and decoupling does not regress it. The primary batch's exact-SHA validation claims still depend on non-scanner controls and independent review, not on the unlanded hardened scanner.

Therefore scanner decoupling does not invalidate the primary batch's defined security/financial certification scope, subject to the restrictions below.

## (b) Sufficiency of existing controls/independent verification

**Sufficient for the defined certification scope, conditional on all existing gates being enforced exactly.** The compensating assurance chain is:

1. exact externally designated candidate SHA and git tree hash;
2. hash-bound authority designation and probe-matrix inputs;
3. registry drift reconciliation and complete canonical probe inventory;
4. positive controls and nonvacuity evidence for refusal/isolation/negative controls;
5. independent artifact byte/hash recomputation by the pack evaluator;
6. atomic/contained collector emission and clean-worktree binding;
7. exact assembled-tree dual independent pre-landing PASS;
8. exact-commit heavy validation after landing;
9. machine-recorded non-goals preventing overclaiming.

These controls independently bind what bytes were validated and what evidence artifacts were produced. They do not make the weak scanner sound, but they are sufficient to prevent scanner weakness from becoming a silent source of primary financial/security certification truth. Any defect found in exact heavy validation remains next-batch input; no direct freeze-surface patch is authorized by this assurance.

## (c) Required restricted/deferred claims in the pin record

The pin record must state these explicitly:

1. **Deferred:** no certification claim that `product-evidence-dependency-scan` is an adversarially complete or approved-member-whitelist evidence-input boundary.
2. **Restricted:** a green current scanner run certifies only the narrow dependency/input classes actually implemented and tested in schema v2; it must not be represented as proof against namespace mutation, constructor reacquisition, reflective mutation, process-global state mutation, dynamic code/module acquisition, or cross-file helper contamination.
3. **Restricted:** `product-evidence-surface-separation` certifies exact-git-tree separation from lane-evidence paths only; it must not be inflated into end-to-end validation-input provenance soundness.
4. **Deferred:** scanner v27/whitelist hardening and validation-witness hardening are fast-follow certification items, not primary-batch certified capabilities.
5. **Unchanged non-goals:** no legal/canon compliance, legal enforceability, production readiness, deployment authorization, external transaction authorization, provider compatibility, customer-data readiness, or operational security approval is certified.

No primary financial or security invariant needs to be deferred solely because of scanner decoupling, provided those claims are exact-candidate, synthetic-validation-scope claims rather than production readiness claims.

## (d) Scanner fast-follow independent integration assessment

**Structurally yes; not yet certified.** Scanner v27 is independently integrable as a fast-follow because its patch surface is confined to validation infrastructure and tests:

```text
scripts/evidence-dependency-scan.ts
scripts/validation-witness.mjs
tests/unit/auth-production-isolation.test.ts
tests/unit/evidence-dependency-scan.test.ts
```

It does not touch `app/`, product `lib/`, `db/`, migrations, financial posting logic, auth enforcement logic, or production runtime surfaces. There is therefore no architectural coupling that requires it to land in the primary batch.

Regression-free integration is **not yet established**. Required fast-follow gates are:

1. independent adversarial review of exact patch sha256 `2281e8eb24f105ecac3b0e366a1d044829bf41ca50b2200102d686e3921889ca`;
2. second independent pre-landing PASS under the same batch procedure;
3. exact composed-tree verification after the primary batch, including scanner witness, zero-file fail-closed control, focused suites, typecheck, lint, secrets/host/diff checks;
4. adjudication of scanner allowance hashes only against final assembled bytes when composed with the synthetic-email sweep;
5. exact-commit heavy validation after fast-follow landing.

If any of those fail, scanner remains uncertified and the restrictions above persist. This assessment relies only on patch surface/scope and published validation claims; it is not a v27 PASS.

## Bottom line for batch sequencing

Scanner decoupling may proceed. The primary batch may be assembled without scanner hardening once its own non-scanner gates are satisfied, but the pin record must carry the restrictions/deferrals above. Scanner v27 remains fast-follow-only and uncertified until independently reviewed and exact-commit validated.
