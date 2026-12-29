# Secret-scan coverage input — estate-specific genus gap + control-plane divergence
**Lane**: security-reviewer | **Date**: 2026-12-29 | **Trigger**: ci-doctor secret-scan hermetic conversion — byte-verified the new stratum. Construction sound; two honest registrations.

## What is correct (byte-verified)

Hermetic composition via the shared git-tree-inputs module (SH-2 correct); green at HEAD — 19,048 files, zero findings; pattern set covers the standard genera (AWS keys, private-key blocks, GitHub/Slack/Stripe tokens, long bearer tokens). Binary-extension skip correct. Pre-conversion defect honestly documented in-byte (silent skip on read failure → git-tree fail-loud). Tree hygiene confirmed: the only committed postgres credentials are deliberate placeholders (`replace-with-X`) and self-documenting localhost CI passwords (`ci-local-only`) — correct idiom, no live exposure.

## Registration 1 — the estate's primary secret shape is uncovered (MODERATE, forward-facing)

This estate's dominant secret genus is **database role passwords in postgres connection strings** — every environment carries role-separated credentials (lpos_runtime_*, migration roles) in exactly that format. The scan's pattern set has no coverage for `postgresql://user:password@` shapes. The accident genus is concrete: operator copies a real `.env` into an example file, or commits a config carrying live credentials — the scan passes green while a production credential enters canon. Calibration honest: zero live exposure today, and localhost-scoped/placeholder textures are correct-but-in-scope shapes needing allowance. Correct scan shape registered: flag postgres URIs whose password segment is neither a placeholder texture (`replace-with-*`) nor a self-documenting local-only value nor localhost-bound — or more conservatively, flag ALL credentialed postgres URIs and pin the known-good committed instances as named exemptions (the scan-estate already practices pinned-exemption machinery elsewhere; staleness-verified per H-3). No weakening of existing patterns implied — additive coverage only.

## Registration 2 — positive-control divergence from sibling strata (process-plane)

Both sibling strata (corruption-scan, host-absolute-path-scan) carry self-verifying positive controls executed at every run — controls-first ordering in main(). The secret scan carries none: mutation-verification happened externally at conversion time, but regex regression after conversion would fail silently toward green (a corrupted or weakened pattern detects nothing, and nothing in the scan detects the weakening). This is exactly the texture the corruption-scan positive controls were built against. Repair shape trivial and mechanical: positive-control literals encoded per the representation-escape doctrine (the specimens carry secret-shaped bytes — the scan scanning itself is the same self-reference genus the corruption scan hit, and the escape doctrine already ratified covers it). File-under-construction-habit: new scan strata should inherit the controls discipline by template, not rediscover it.

## Verification atoms armed for when either lands
- SR-SS-1: planted postgres-URI-with-live-shaped-password in a scratch ref fails the scan; placeholder/localhost shapes pass
- SR-SS-2: positive controls execute at every run before tree scan, and a deliberately weakened pattern (scratch mutation) fails the controls
