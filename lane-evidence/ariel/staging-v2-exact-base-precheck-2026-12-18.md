# ARIEL — replacement staging exact-base precheck (2026-12-18T07:28Z)

Lock record verified: `lane-evidence/release-tester/batch-assembly-staging-lock-v2-2026-12-18.md` (branch `staging/batch-assembly-v2-2026-12-18`, scope op0+ops1-13 excluding op14 per CTO `ea780a44`).

Mechanical verification at freshly captured base `78221e653d79dd73f735bde3d1ebd018380ab276`:

- base tree: actual `536bdcf77b9c6983d836892c851f106014083163` == lock-record tree exactly — PASS
- artifact hashes at base: ops 1-13 all sha256-exact vs runbook table — 13/13 PASS, zero failures, zero missing
- base Gate-C blob: `99b657c3bbbcf6140ba1a2b9296f741493408fd8` (unrestored) — op0 byte-restore remains mandatory; target blob `d659bd5ae3d75a709a676b7e34f2fa364ed91e72` / sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5` / 4,558,301 bytes

Precheck only — not a composed-tree review, not staging verification (no staging ref exists yet). Reproduction: git-show/sha256sum per artifact against base `78221e65`; full transcript in scratch. Verifier v2 armed for the replacement staging ref.
