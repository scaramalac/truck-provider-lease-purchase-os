# Migration documentation hygiene verification — machine-checked clean at canon (2026-12-19, code-health)

Lane: code-health, mission item 2 (merge-train hygiene). The standing directive cites
"README migration count already stale" as the exemplary docs-hygiene defect class. Machine
verification of the full docs surface at current canon, closing that item with evidence.

## Method

1. **Count verification**: 244 `.sql` files in `db/migrations` at canon tip — matches the
   dynamic-manifest validation count exactly (241 numeric + 3 z-suffix).
2. **Docs sweep**: all 135 markdown docs (docs/, README, migration-related) scanned for
   numeric migration-count claims — 27 claims found, each triaged. All apparent "stale"
   hits are false positives: historical lane-evidence records (immutable evidence, correct
   as-of their canon positions) or non-count references (e.g. "IA-054 / PR #54"). **Zero
   stale migration-count claims in product documentation.**
3. **Deep verification of the precise claims** in `docs/ARCHITECTURE-CURRENT-STATE.md` —
   falsifiable-detail checking rather than count-matching:

| claim | machine result |
|---|---|
| filenames span 1–248 | exact — min 1, max 248 |
| numeric gaps 210, 216–220, 232 | exact — no more, no fewer |
| z-suffix exceptions 0158z/0181z/0204z | exact — all three present, zero others |
| chain ends `0248_posting_batches_source_unique_constraint_rename.sql` | exact |
| 244 total | exact |
| no nonstandard filenames | confirmed — zero parse failures against `NNNN[z]_*` shape |

## Verdict

**Migration documentation hygiene is machine-verified clean at current canon** — the
directive's exemplary staleness item is closed. The architecture doc's precision (exact gap
enumeration, z-suffix documentation, manifest sha256 pinning) is the correct end-state for
this class: claims falsifiable, and here verified true. Audit procedure scripted; will
re-run automatically when the merge train resumes and migrations shift — the gap/z-suffix
details are the first claims any train movement would falsify, making this a high-sensitivity
hygiene tripwire for the post-freeze landing sequence.

