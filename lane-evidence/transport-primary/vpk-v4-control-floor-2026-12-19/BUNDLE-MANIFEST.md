# [TRANSPORT-PRIMARY] VPK v4 control-floor execution bundle — 2026-12-19

Verbatim execution of vpk-18-controls-bytebound.mjs (v4 byte-bound control-floor probe) on the certifying Linux host. Zero interpretation; raw transcripts committed. sha256 machine-copied in full below.

Preparation (machine facts): harness supplementation into VPK_REPO re-synced from canon HEAD immediately pre-execution; per-file cmp verification diff-free; positive-controls-env-attestation.mjs byte sha256 c4da123de97a20f2128f05def5a1a0f1047891e489592ad86c38247988683962 (third re-pin). VPK_REPO HEAD machine-verified 4d5fb191232258b5ee9a7cea54bb2a2f4ef45810 in-probe (VPK-18-0). Execution-root dotenv inventory machine-recorded clean in-probe (VPK-18-1): all 8 loadable names absent.

Result: rc=0 — 3/3 suites green: journal/producer 46/46, launcher 8/8, emitter 32/32, byte-bound clean-root-verified. Suite byte prefixes recorded in probe stdout: journal ca3364a610cd586d…, launcher 11f3d378e70127a7…, emitter c4da123de97a20f2….

Wall-clock 19101ms — cross-validated non-vacuously: independent direct re-execution of the emitter suite standalone completed in 13.9s wall with identical 32/32 green including the EA-C21 real-launcher positive; the corrected launcher's readiness path is fast when the genuine chain succeeds. Zero leaked next-server processes post-execution (machine-verified).

Scope: primary-transport leg only. D-B dual confirmation requires noe's corroborating execution on these same bytes. Certification-grade status awaits analyst verdict.
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  vpk-18-controls-bytebound.stderr.txt
6c310385ddba88048b6f2d701e9fc212800d48381921a3ba5493e2e4fe37323e  vpk-18-controls-bytebound.stdout.txt
5d804b5475ec63847ccaaac4dd54d9f951c05f5d0caf3739473f419cab2e551f  vpk-18-controls-bytebound.transcript.txt
