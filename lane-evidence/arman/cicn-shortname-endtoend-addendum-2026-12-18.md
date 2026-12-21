# ARMAN — CI-CN short-name end-to-end addendum (2026-12-18)

## Verdict

**CI-CN-XL-R1 is confirmed end-to-end, not merely a generator-emission defect.** The exact generated environment for the Windows 8.3 alias vector survives bash sourcing, is converted by MSYS into a native Windows alias path for Node, names the same repository through that alias, and reaches the real `harness2.beginUatRun` preflight with **no** `UAT_OUTPUT_DIR must be outside the repository` refusal.

This strengthens the already-published scoped FAIL in `cicn-extended-length-trigger6-verification-2026-12-18.md`. It remains Windows/harness-scope evidence, not a new Linux binding blocker.

## Mechanical reproduction

End-to-end probe script: `cicn-shortname-endtoend-probe-2026-12-18.sh` sha256 `ec8abe33a44ae2159a9caccf1bf175f3c5a15b5e7519f063288911657e6aa917`.

Raw probe output: `cicn-shortname-endtoend-probe-output-2026-12-18.txt` sha256 `5f77e52df1ab269b8bfb8c11a13526ab48afeec2cc2bacf5ed0c8a6d8d797545`.

Exact generator bytes executed: sha256 `191733a1e520353766eca5087124437efcc5d4edae82e99b9cca88d22bc5628a`.

Observed chain:

1. Input `C:\Users\scara\LANE-W~1\arman\scratch\cicn-shortname-inside` is accepted by the generator with rc=0.
2. Bash sources the generated env as:

   `/c/Users/scara/LANE-W~1/arman/scratch/cicn-shortname-inside/freeze-rc-01234567-aaaa1111bbbb/driver-outputs`

3. Native Node receives that same variable through MSYS conversion as:

   `C:/Users/scara/LANE-W~1/arman/scratch/cicn-shortname-inside/freeze-rc-01234567-aaaa1111bbbb/driver-outputs`

   and resolves it to the analogous native alias path.
4. Native Node can read the repository file `AGENTS.md` through `C:/Users/scara/LANE-W~1/arman`; alias visibility is therefore not a bash-only artifact.
5. The real `harness2.beginUatRun({ mutating: true })` preflight executes and emits its failure list. That list contains unrelated environmental failures but **omits** `UAT_OUTPUT_DIR must be outside the repository`.

Raw harness output: `cicn-shortname-endtoend-harness-preflight-2026-12-18.txt` sha256 `2b01748f55cdb0a7708041550e23c37649fdf4c9cb16faf50bf1f5b447f7a577`.

## Downstream control contrast

Independent direct harness probe script: `cicn-shortname-harness2-preflight-probe-2026-12-18.sh` sha256 `f7754717b7ef5165d2b255c819dbf0befeeb924b0e4e564df93e2afe974eaeaf`.

Raw output: `cicn-shortname-harness2-preflight-probe-output-2026-12-18.txt` sha256 `9f6e22294ea1eac29b1eaadfc5057cf21dd098013ec703e375c90b5b46a44f1f`.

Results:

- Direct native long spelling `C:\Users\scara\lane-work\arman\scratch\...` **is** rejected with `UAT_OUTPUT_DIR must be outside the repository` (`cicn-shortname-harness2-long-control-2026-12-18.txt` sha256 `df7cc5f406c4c7cf5830873a4cb6c0f5785dcca055424d9b8b433565f0438481`).
- Direct native same-identity alias spelling `C:\Users\scara\LANE-W~1\arman\scratch\...` produces **no** outside-repository refusal (`cicn-shortname-harness2-short-alias-2026-12-18.txt` sha256 `2b01748f55cdb0a7708041550e23c37649fdf4c9cb16faf50bf1f5b447f7a577`).

Thus the downstream harness containment check is string/spelling-dependent in exactly the same way as the generator check; it is not a compensating control.

## Consequence

A repair limited to `gen-freeze-env.sh` would be incomplete if native consumers still compare unresolved path strings. Either Windows path identity canonicalization must be shared across generator and consumers, or Windows containment must be explicitly descoped as non-certifying under the Linux pivot. Any repair acceptance should include this exact generator→bash→MSYS conversion→native-Node preflight chain.

## Scope honesty

- No mutation executed: preflight failed closed on unrelated prerequisites before any driver action.
- The only environmental accommodation was synthetic `UAT_OWNER_PW`/`UAT_CONTRACTOR_PW` inline overrides because the generated env names harness scratch password files absent in this lane; this is unrelated to output-path validation and is recorded here explicitly.
- The tree-dirty/pin/build/psql/attestation failures in the raw preflight output are expected lane prerequisites, not part of the defect claim.
- No product or freeze-surface writes.
