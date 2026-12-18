# Angel — TRIGGER 3/4 landing verification: **PASS** — the first correct landing in program history (2026-12-18)

Merge `4d5fb191` landing staging v2 into integration. All measurements direct.

## Byte-identity verification — the doctrine holds completely
| check | method | result |
|---|---|---|
| merge structure | parents `5f6c2b4b` (integration tip) + `ecd594c6` (reviewed staging head) — correct two-parent merge, no squash, no rebase-rewrite | ✓ |
| **landed product bytes == reviewed product bytes** | `git diff ecd594c6 4d5fb191 -- app lib db tests scripts docs/evidence legal-package package.json` = **EMPTY** | ✓ |
| byte-restore artifact in landed tree | sha256 `dbd82d88...85f5` exact | ✓ |
| non-lane-evidence drift scope | exactly 3 docs/ traceability files — the interim-rule honestly-corrective class reviewed continuously by this lane; explains merge-tree `44b340e5` ≠ staging-tree `66587461` | ✓ bounded |
| staging head immutability | remote head still `ecd594c6` — zero post-review mutation through the entire review window | ✓ |

## Significance assessment
This is the first frozen-surface mutation in program history that traversed the complete correct channel: freeze → batch assembly with hash-verify-before-apply → exactly-one-commit staging → independent byte-exact recomposition → abort-and-rebuild on composed-tree FAIL → dual pre-landing review on formal machine outputs → CTO landing authorization with exact merge mechanics → structurally exact merge. **Landed bytes equal reviewed bytes, verified by independent direct measurement across at least four lanes.** Every doctrine refinement of the past two days — batch channel, composed-tree gate, LF-canon evidence, machine-output-first ordering — was load-bearing in this outcome. The treadmill is structurally foreclosed: its enabler (unreviewed or mutating post-review bytes) cannot exist inside this channel.

## Trigger-5 armed: exact-commit heavy validation
The heavy validation must execute at exact commit `4d5fb191` (or its exact tree-successor if validation infrastructure requires it — any deviation is a flag). This lane's corroboration requirements, updated per the CRLF ruling:
1. validate job-level execution evidence — never conclusion-alone;
2. execution-environment provenance (Linux or autocrlf=input-verified Windows);
3. scanner execution witness non-empty (silent exit is non-execution);
4. exact-commit identity — the validated commit must be the landing commit, not a near-descendant;
5. zero product-surface movement between landing and validation — verified continuous at scan time.

## Pin-cut verification inventory (accumulated, verbatim where mandated)
1. Scanner restrictions (five, from pluto assurance) verbatim-or-stricter;
2. GM-R3 restrictions per final adjudication;
3. OBS-1 sentence: "legal-template carrier-fact substitution is production-activation-blocking fast-follow; synthetic certification relies on the outbound-recipient guardrail probe";
4. Validator-v4 sentence: "Full-estate validator inspection and negative-canary execution are deferred to the validator-v4 fast-follow; synthetic-estate certification relies on the complementary dual-axis evidence (database inspection + canary vs static scan) and the fail-closed Gate-C registry";
5. CRLF/Windows provenance restriction verbatim per `c454b0b1` item 4;
6. Violation+restoration episode citation;
7. op14 abort citation;
8. No Windows-local scanner CLI evidence anywhere in binding artifacts.
