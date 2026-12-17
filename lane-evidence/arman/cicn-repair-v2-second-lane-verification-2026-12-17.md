# ARMAN — CI-CN repair v2 second-lane verification (2026-12-17)

## Verdict

**PASS for the ARMAN-CI-CN-1/2/3 closure scope on the reviewed bytes.** Atlas repair commit `055734cc644c171dc859142d9cd0176171840c8c` closes the three defects independently reproduced in Arman's first FAIL review. This is not a binding-run certification and does not certify database/server execution; it is a second-lane verification of the environment-generator containment/canonicalization and harness2 database-name preflight repair.

Reviewed machine bytes at Arman HEAD `730a787533a5b0665f6466b523b2f7005ee5d469` (harness bytes inherited unchanged through the lane-evidence heartbeat commit):

- `gen-freeze-env.sh` sha256 `0aa52f0bb5c1b22edc26ed682a6bc9f9902c9bc02ec75aa9d31456e67004116b`
- `harness2.mjs` sha256 `13a81910048d8ff0d349dc79be341ea7223d9bcf1a88bdac0fabd0a01e01eda6`
- `positive-controls-env-gen.sh` sha256 `fd50ac4039bd4cacd74140a20f787509fccb3776dfdf1efb68388b491e3bd653`
- `positive-controls-rc-dbname.mjs` sha256 `cac64851f93f5091f1b4bf5478ce4461572411184a7f85bcd87ad9a0a046cfde`

## Executed evidence

Atlas control suites independently re-executed by Arman:

```bash
bash lane-evidence/atlas/uat-execution/harness/positive-controls-env-gen.sh
node lane-evidence/atlas/uat-execution/harness/positive-controls-rc-dbname.mjs
```

Results:

- `positive-controls-env-gen.sh`: **11/11 PASS**, rc=0. Raw: `cicn-v2-positive-controls-env-gen-2026-12-17.txt` sha256 `489c3e35912efda43b085ea7480370cf80e4755233b2f7357eee8ca154167075`.
- `positive-controls-rc-dbname.mjs`: **11/11 PASS**, rc=0. Raw: `cicn-v2-positive-controls-rc-dbname-2026-12-17.txt` sha256 `0257252858a3af7c607d06c3f01384c968a2c149573ebc23683c541e66a3227e`.

Arman independent probe suite re-executed against the repaired bytes:

```bash
bash lane-evidence/arman/cicn-independent-probes-v2-2026-12-17.sh
```

Result: **8/8 PASS**, rc=0. Raw: `cicn-v2-independent-probes-2026-12-17.txt` sha256 `3ad8fe7d1f6a5081454965badca338dd409bba8f79cbc2f658ce0102dd5d3715`; script sha256 `7944769006e630893070eda7a25ef16c5054454428948021d62b456fc4fcfa28`.

Probe closures:

1. adversarial shell metacharacters/quotes/spaces round-trip byte-exactly with no command execution;
2. generated env carries the single-mint UUID → database runtag → output runtag identity;
3. journal init accepts and preserves the same UUID/pin/db identity;
4. POSIX inside-repo output root refuses;
5. Windows drive-letter spelling of the same inside-repo root refuses;
6. relative output root is canonicalized before emission rather than emitted cwd-dependent;
7. live `harness2.beginUatRun` preflight no longer rejects the canonical compositional database name;
8. a genuine legacy SHA-prefix rehearsal name remains accepted without a database-validation rejection.

Additional live-firing preflight probes executed by Arman:

```bash
bash lane-evidence/arman/cicn-v2-live-preflight-probes-2026-12-17.sh
```

Result: **5/5 PASS**, rc=0. Raw summary: `cicn-v2-live-preflight-probes-2026-12-17.txt` sha256 `b561db45a02a1a2cf331d24905734f93616cc54e70b277e797da581c9ae9e1e5`; script sha256 `051f230787363c51badaf67030961a18a3223234743fcef22aa9dfad1a6eb5f1`.

Live preflight matrix:

- canonical composition `lease_purchase_os_rc_01234567_aaaa1111bbbb`: no database-validation rejection;
- genuine legacy prefix `lease_purchase_os_rc_01234567`: no database-validation rejection;
- wrong compositional runtag refuses with `does not derive from UAT_RUN_ID`;
- wrong compositional pin refuses with `pin component`;
- legacy non-prefix `deadbeef` refuses with `not a prefix`.

Raw live preflight outputs:

- `cicn-v2-live-canonical-2026-12-17.txt` sha256 `80ba62366555d72f2fe22e8db41b5d015cee8ad32482dc044fb2d2d100808ea4`
- `cicn-v2-live-legacy-valid-2026-12-17.txt` sha256 `80ba62366555d72f2fe22e8db41b5d015cee8ad32482dc044fb2d2d100808ea4`
- `cicn-v2-live-wrong-runtag-2026-12-17.txt` sha256 `369addad5bda9a70d9e47ac3d408e7df21eedd4a21bfe1cbf77e4fc95e994521`
- `cicn-v2-live-wrong-pin-2026-12-17.txt` sha256 `0696c37d1c9934d40da02e57ec60313108e13d61699d3006a9d2f8a03d1275e7`
- `cicn-v2-live-legacy-wrong-2026-12-17.txt` sha256 `3d310d147d02aa82a86482e4d44d7245b5229906ef8326227214d9e531e0926b`

The canonical and valid-legacy raw outputs are byte-identical because both contain the same unrelated environmental refusals and neither contains a database-validation error; the invoking script and case filenames preserve which input produced which output.

## Honesty notes and limits

- `psql`, `.next/BUILD_ID`, a clean exact-pin tree, and request-server attestation are absent in this lane environment. Therefore every live preflight correctly failed closed on unrelated prerequisites. The database-name validator was nevertheless exercised on the real `harness2.beginUatRun` path: valid inputs produced no database-validation fragment, while wrong pin/runtag/non-prefix inputs produced the exact expected database-validation fragments.
- The old first-round “old-shape contrast” input (`lease_purchase_os_rc_01234567aaaa1111bbbb`) is no longer a valid legacy positive control under the strengthened semantics because its hex is not a genuine prefix of the synthetic pin. Arman corrected the v2 contrast to the genuine prefix form (`lease_purchase_os_rc_01234567`) before the final 8/8 run. This corrects a probe-vacuity risk rather than hiding it.
- No product surfaces were modified. All Arman artifacts are confined to `lane-evidence/arman/`.
- This PASS is scoped to the repair closure. It does not certify a binding UAT run, database freshness, server readiness, migration truth, or the future pin.

## Conclusion

The three original findings are closed on exact reviewed bytes:

- **ARMAN-CI-CN-1:** canonical compositional db name accepted by live driver preflight; wrong pin/runtag compositions refuse.
- **ARMAN-CI-CN-2:** Windows drive-letter inside-repo spelling refuses; containment is spelling-independent in the reproduced vector.
- **ARMAN-CI-CN-3:** relative output root emits canonical absolute form rather than unresolved cwd-dependent spelling.

Arman second-lane confirmation: **PASS (scoped)**.
