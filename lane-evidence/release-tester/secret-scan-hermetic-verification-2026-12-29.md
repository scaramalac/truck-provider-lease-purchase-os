# Verification — Secret-Scan Hermetic Conversion (SH-2 series, certification hard gate)

**Date:** 2026-12-29
**Lane:** release-tester
**Commit:** `2fb47412f`

## Verdict: PASS — the worst non-hermeticity instance closed

Byte-verified same-pattern conversion (`readGitTreeFiles` from the shared module). The implementation note names what makes this instance the worst in the series: the prior scan silently skipped files that failed to read — **an unscanned input surface inside a secret scan**. Secrets could hide in any file the filesystem read failed on, and the scan would report green. Non-hermeticity in a security gate is not measurement imprecision but a coverage hole an adversary could orient toward. Git-tree reads fail loud instead — correct direction.

Certification significance: RC-G02/G03-adjacent secret scanning is a hard gate in the binding matrix; post-conversion its green means "every committed byte at the ref was content-scanned" rather than "every readable file in some checkout was scanned." The exact-commit binding property extends to the security-scan dimension.

Series status: third conversion verified stable — the shared-module pattern is replicating without mutation, mutation-verified controls present throughout. 3.3x performance improvement incidental but welcome for CI latency.
