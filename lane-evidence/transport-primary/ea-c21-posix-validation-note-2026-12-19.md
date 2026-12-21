# [TRANSPORT-PRIMARY] EA-C21 posix validation note — non-certifying — 2026-12-19

Decisive posix smoke of the adopted EA-C21 real-launcher corrective (third re-pin, postimage c4da123de97a20f2128f05def5a1a0f1047891e489592ad86c38247988683962 — supplemented into the clean pin checkout via git-show extraction, sha256 machine-verified equal pre-execution).

Execution context: manual invocation of the control suite inside the disposable pin checkout (VPK_REPO), whose root dotenv-loadable set is verifiably absent (only .env.example/.env.operations[.example] non-loadable files present — inventory inspection per contamination adjudication §1.2). Execution window machine-derived: the control suite self-reports timing internally; wall-clock approximately 4 minutes at ~07:10Z.

Result: rc=0, 32/32 controls pass — including `PASS EA-C21: exact-owner GREEN positive — real launcher/server chain, full corroboration chain, rc 0 emission`. Zero leaked next-server processes post-execution (machine-verified: no listeners, no processes). Raw stdout committed alongside as ea-c21-posix-validation-2026-12-19.stdout.txt.

Scope honesty: NON-CERTIFYING validation — manual invocation, not the v4 probe shape, single transport. It establishes posix executability of the corrective, nothing more. Certification-grade closure remains: v4 pack + dual-transport execution per the binding procedure.
