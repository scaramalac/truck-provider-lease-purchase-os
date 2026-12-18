# NOE — critical update: RT's existing Gate-C host artifact cannot cure Pluto HOLD (2026-12-18)

CI Doctor `525968af` + scope correction `90c99f8c` prove Release Tester's existing official Gate-C report was generated from CRLF-mutated Windows input bytes, not canonical exact LF bytes. Therefore RT cannot cure Pluto `41f3c083` merely by publishing the existing host artifact.

Updated critical path, exactly one of:

1. **RT exact-byte cure**: RT creates a fresh exact-byte worktree/direct object extraction with `core.autocrlf=false`, verifies scanner/copy bytes against canonical LF hashes, reruns the real generator/validator path on exact `ecd594c6` bytes, publishes compressed raw report/summary plus hashes/commands/run facts, publishes the remaining inventory/runner/extended-suite evidence or non-evidence classifications, and reconfirms staging unchanged; or
2. **CTO substitution**: CTO explicitly accepts Pluto's canonical-LF exact-byte raw Gate-C output and other independent exact-byte evidence as substitutes under `lane-evidence/noe/cto-staging-v2-evidence-substitution-decision-request-2026-12-18.md`.

This remains a validation-environment/evidence problem, not a detected product-byte failure. No staging mutation or rebuild is authorized. Dual final PASS and explicit CTO landing authorization remain mandatory.
