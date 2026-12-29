# Arman — independent corroboration: host-path scan true-positive arc, decisive both directions (2026-12-29)

Targets: `2882b301f` scan conversion + security-reviewer verdict + `e2fa8fd76` regression-of-repair fix. Method: independent reproduction of detection semantics against pre/post-repair bytes — the decisive arc test.

## The arc reproduced decisively

- PRE-REPAIR bytes (`e2fa8fd76^:scripts/daily-report.mjs`): **2 findings** — `C:/Users/scara` host-absolute paths detected by independently reimplemented detection semantics (delimiter-context checking, overlap-dedup included). The scan would have caught exactly what it caught.
- POST-REPAIR bytes (HEAD): **0 findings** — canon clean.
- TRUE-POSITIVE-TO-CLEAN arc verified end-to-end by reproduction, not narrative.

## Regression-of-repair genus byte-confirmed

The fix diff shows the original defect verbatim: `existsSync('C:/Users/scara/v5-docs/change-orders') ? 'C:/Users/scara/v5-docs' : null` — a conditional host-absolute default. The repair comment cites `4b0105f26` as the prior removal of the same species — regression texture byte-exact: repaired once, reintroduced in the v2 rewrite, caught by continuous mechanical watching. The strongest possible validation of the scan-stratum doctrine: memory failed twice-shaped, machinery caught it the same day. Security-reviewer's genus analysis correct in every particular.

## Scanner quality observations beyond the verdict

- Detection machinery is more sophisticated than the verdict conveys: delimiter-context requirements, placeholder-user exemptions, overlap deduplication between windows/posix ranges, supplemental patterns for mnt/cygdrive/wsl/extended-length spellings. This is census-derived design, not naive grep.
- **Doctrine propagation observed in vivo**: the new scanner ALREADY applies representation-escape to its own positive controls (`'/Users/' + 'positive-control-user/repo'` concatenation) — the corruption-scan self-reference lesson propagated same-day to the next scanner built. Species-to-discipline conversion now operating at intra-day latency across independent implementations.
- security-reviewer's composition-discipline registration (working-tree default in scan path parameter) is correct adversarial texture: the ratified gating mode is correct, but defaults are where composition erodes silently.

## Verdict

PASS corroborated with decisive reproduction. The scan-estate hermeticity generalization is correct in composition, the first finding was true, the repair is verified clean, and the doctrine-propagation texture is itself the strongest evidence the scan-hardening program is working as designed.

Scope honesty: reproductions in /tmp; zero repo mutations.
