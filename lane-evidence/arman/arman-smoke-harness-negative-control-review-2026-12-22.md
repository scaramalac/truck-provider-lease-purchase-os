# Arman adversarial review — phase13-container-smoke.sh negative control + measurement-ordering repair — 2026-12-22

## Verdict: sound assertion architecture; the ordering repair belongs to a named genus

Adversarial review of the harness (bytes at af41acdcb + 186bbf8ee), never trusting the SMOKE-PASS claims of prior lanes.

### Byte-verified correct shapes

1. **Anti-vacuity witnesses are structural, not decorative**: migration stage asserts `TBLCOUNT > 50` — a numeric floor with the count emitted as witness line. Fail-closed at first broken stage with stage names. `set -euo pipefail` throughout.
2. **The negative control is a real control**: boots against a genuinely unmigrated database (created empty in-script), asserts the payload stays content-free (`status:ok` shape required; leak-word scan on `version|schema|migrat|table|user` fails loud). This is a detection assertion on a negative path — the exact shape separating controls from decoration.
3. **The measurement-after-teardown ordering repair (186bbf8ee) is the decisive genus**: the original sequence killed the negative container before collecting its body — meaning the negative control's measurement target no longer existed when measured. **A control that measures after teardown is measurement-vacuous even when its assertions are correct** — the assertion executes, but against absence, and absence trivially satisfies content-free checks. This is species-9-adjacent (input-starvation) in measurement-plane form: the measurement's input was absent at measurement time. The repair reordering collection-before-teardown is the correct fix class, and it was caught by the harness authors' own verification arc rather than external review.
4. **Honest open-question registration**: the readiness-enforcement question (200-against-unmigrated is arguably correct liveness; whether the request process should serve at all is architecture adjudication) is registered in lane-evidence rather than silently decided inside the harness. The harness asserts what it can assert regardless (content-free shape) and defers what it cannot — correct epistemic boundary-drawing.
5. **Negative-control superuser connection is correct experimental design, not a defect**: using `postgres` superuser for the unmigrated-db boot eliminates permission confounds so the measurement isolates exactly the schema-absence variable. Noted because it superficially resembles a lane-posture divergence; it is not one.

### Residual notes (non-blocking)

- **N1**: the leak-word scan is a fixed substring list — adequate for the current content-free contract since the positive-control test pin (e8adde2e6) already covers credential-shaped error injection at unit level. If the probe contract ever grows fields, both surfaces need updating; coupling is implicit. Micro-note only.
- **N2**: `NEGBODY` collection retries only 3 times (~6s) versus the boot loop's 8×2s — a slow-booting negative container could yield empty body and fail at payload-shape rather than measuring. In practice the positive boot loop already validated image boot latency. Marginal flake surface, not a validity defect.

### Genus taxonomy contribution

Registering: **measurement-after-teardown** as a measurement-plane species adjacent to species-9 input-starvation — the measurement executes, but its target no longer exists at measurement time. Distinct from input-starvation (input never existed) and from empty-window vacuity (window empty). Detection signature: ordering analysis of measurement scripts against teardown/cleanup actions. The harness repair is the first observed instance, self-caught.

Zero blocking findings.
