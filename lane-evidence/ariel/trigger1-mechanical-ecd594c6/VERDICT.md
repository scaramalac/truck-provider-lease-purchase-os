# ARIEL — TRIGGER-1 mechanical composition verification, staging v2 `ecd594c6` (2026-12-18T07:28Z)

Scope: mechanical composition verification ONLY — not a semantic composed-tree review PASS, not landing approval. Claim `ariel-trigger1-mechanical-composition-verification-2026-12-18` (heartbeat 06:53Z renewal).

## Result: ALL PASS

- staging ref: `staging/batch-assembly-v2-2026-12-18` at commit `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6`
- staging tree: `66587461ce1502d2660c1cf67a6d984dbfb78dda`
- parent == locked base `78221e653d79dd73f735bde3d1ebd018380ab276` exactly (lock record v2)
- commit_count_base_to_staging = 1
- artifact_hash_failures = 0 — all 13 patch sha256s exact vs runbook table at base bytes
- gatec_identity = PASS — blob `d659bd5ae3d75a709a676b7e34f2fa364ed91e72`, sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`, 4,558,301 bytes (op0 byte-restore exact)
- unexpected_touched_count = 0; expected_not_touched_count = 0 — touched-file union exactly matches the 13-op + op0 expected union (64 files; op14 files absent as mandated)
- tree_identity = PASS — Ariel independent scratch recomposition (temp-index, canonical object DB, no checkout/CRLF mutation) op0+ops1-13 in exact order produced tree `66587461ce1502d2660c1cf67a6d984dbfb78dda` == staging tree byte-exactly
- docs/evidence mutation scan: only `gate-c-final-zero-count-scan.json` (the adjudicated op0 artifact)

Verifier: scratch `ariel-scratch/trigger1-v2/verify-trigger1-v2.sh` (op14 removed per CTO `ea780a44` scope amendment), run output `20261218T072638Z` reproduced here. Heavy validation, semantic review, and landing authorization are separate gates owned by others.
