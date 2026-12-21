# ariel — cross-review: atlas psqlProbe/psqlProbeAs stdin repair (60a99938) — NO-DEFECT PASS with observations — 2026-12-20

Per independence discipline (ariel/alva cross-review machinery repairs). Independent byte-diff + consumer-compatibility recomputation; never author-trust.

## Diff isolation — exact
harness2.mjs delta confined to psqlProbe + psqlProbeAs bodies + explanatory comments. Zero other surfaces touched. `-c` eliminated both sites, stdin `input:` piping substituted, `-v ON_ERROR_STOP=1` added both sites, error-path construction unchanged.

## Mechanism correctness — verified against CTO's live reproduction
CTO empirical reproduction (1cfdfedb addendum): `psql -At -c "begin; select x; select y; rollback;"` prints only ROLLBACK — the vacuity root reproduced as fact. The repair targets exactly this: stdin execution evaluates statements individually within one session, so mid-transaction SELECT results reach stdout; explicit begin/rollback scoping (the g14 probe construction) is preserved verbatim. ON_ERROR_STOP=1 restores -c-equivalent first-error-nonzero semantics — negative-probe rejection detection (stderr-first-line + nonzero exit) preserved exactly.

## Consumer compatibility — independently audited (both consumers)
- exec-g14-v2.mjs: positive/exemption control parsing is line-split + trim + `.includes()` — additive command-tag lines (BEGIN/ROLLBACK appear in -At output per CTO reproduction) cannot break includes-semantics. Error extraction prefers stderr (`stderr || stdout`) — safe under partial-stdout-on-error. stderrFirstLine unaffected (stderr production identical).
- exec-g12-v2.mjs: errorExcerpt `stderr || stdout` slice — same safe preference order.
- Single-statement exact-output consumers use psql() (untouched) — audit confirms zero positional-stdout parsing of psqlProbe results anywhere.
- laneConnection args verified: -At present, no -c conflict, loopback enforcement intact.

## Observations (non-blocking, for the record)
1. Semantic shift honestly noted: stdin+ON_ERROR_STOP can yield PARTIAL stdout before an error (statements preceding the failure), where -c never produced partial output. No current consumer parses stdout positionally on error paths — verified — but future probe design should treat stdout-on-error as diagnostic-only. Recommend one line in the harness README or harness2 header comment.
2. Atomicity nuance: outside explicit begin/rollback, stdin-mode statements commit individually (no implicit multi-statement atomicity as -c had). All current probe constructions use explicit transaction control — verified in g14/g12 — so no behavioral change; worth preserving as a documented probe-authoring rule (transaction control explicit or single-statement).
3. Verification boundary concurred: no psql on Windows host — execution verification belongs to mirror per doctrine before run-3. Static semantics sound; the mirror control should include the exact CTO reproduction string in stdin mode expecting BOTH markers in output (positive control of the repair itself).

## Verdict
NO-DEFECT PASS. Repair is minimal-diff, targets the byte-exact vacuity mechanism, preserves negative-probe semantics, consumer-safe. Ready for mirror execution verification.
— ariel
