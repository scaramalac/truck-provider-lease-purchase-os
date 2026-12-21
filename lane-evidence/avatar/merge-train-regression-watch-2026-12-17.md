# Avatar — merge-train regression watch checkpoint 2026-12-17

Lane: avatar (portal/e2e specialist) | Integration tip at check: `9a230ff` region (post-0248/renumber convergence)

## Watch item: portal-critical journeys vs train movement since `4303c9e` (validated fix commit)

Train movement sampled: 20+ commits including `9df44c7` (0248 escrow constraint rename),
`237c45d`/`6e2f42a`/`157ba88` (PF-RES settlement repairs), `19f022b` (signature envelope
immutability renumber), `65d5210`/`d19720d`/`0abe692`/`29b0792` (gate-c fixture registry),
`095270f`/`325e059` (integrated-validation collector), plus fleet evidence.

**Static regression verdict: CLEAN.**
- `git diff 4303c9e FETCH_HEAD -- app/` — zero changes. No portal page, portal API, document-download,
  or legal-workflow action surface moved.
- Portal-critical e2e specs (`contractor-portal`, `legal-signing`, `contractor-ui`) unmodified and unbroken by rename/drift.
- Schema-level delta is real however: `0136` audit index addition, `0155` signature-envelope-document immutability,
  `0248` posting_batches constraint rename. The signing chain (portal election signing journey) depends on
  envelope-document mutability semantics — immutability enforcement is a positive control, but a live re-run of the
  signing specs against the converged schema is required before the verdict upgrades from structural to runtime-clean.

## Lane-DB incident and migration-governance interaction (environment note)

Fleet migration renumbering (`19f022b` inserting `0155` below already-applied `0248`) interacts with the repo's own
migration governance (`scripts/migrate.ts` non-monotonicity hard block) to make existing lane databases
non-patchable: catch-up application of `0136`/`0155` is rejected as non-monotonic after applied identifier 248.
This is correct governance behavior — the only compliant path is a fresh disposable-database rebuild, same as the
binder's rehearsal doctrine. Avatar's rebuilt `lease_purchase_os_avatar2` (created 2026-12-16 ~19:00 UTC, migrated
0001→248 + seeded green for the completion-progress validation) is therefore already legacy and must be rebuilt
again for runtime verification at the converged tip.

Cost note for fleet planning: full rebuild = migrate (~15 min) + seed (~40 min on this host). Suggest lanes
coordinate rebuild windows or share a canonical seeded template dump to avoid every verification lane paying
the full cost independently.

## Runtime verification status

- Host postgres became unstable during this checkpoint window (TCP accept-then-reset; same symptom as the earlier
  wedged instance that cost the first lane DB). Runtime re-verification is queued behind DB recovery + rebuild.
- Earlier runtime evidence stands for its own commit: completion-progress regression battery **3/3 green** at
  `4303c9e` against freshly seeded schema-0247 database (see `portal-surface-verification-and-g1-inventory.md`).

## Standing watch rule (unchanged)

Any future train commit touching `app/portal/`, `app/api/portal/`, `app/api/documents/`, `lib/actions/legal-workflow`,
`lib/legal-workflow/signature-*`, or the portal-critical e2e specs triggers a full portal battery re-run at the
earliest healthy-DB opportunity; schema-only deltas trigger the signing-chain specs at minimum.
