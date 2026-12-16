# Tip `99ca3c7` verification — ROB verification lane

**Result: VIOLATIONS PRESENT — scanner correctly fail-closed (`ready=false`, 14 violations). All are registration debt on this delta's new/edited surfaces — the scan-297/298-class remediation cycle, NOT a scanner integrity issue.**

## Delta shape (`b7bd982..99ca3c7`, +1805/-127, 41 files)
- `a028082` **controlled-export governance** — `lib/export-governance.ts` (+125): per-actor rate limits + per-grain row caps, audited fingerprints, documented concurrency limitation
- `4554f38` + `a56a0ac` consent-reconciliation tightening + edge-case hardening (`integration-reconciliation-edge-cases.test.ts` +293)
- `99ca3c7` a11y labels + `accessibility-management.spec.ts` (+81, new)
- `datatruck-import.ts` +10, `datatruck-import-state.test.ts` +100 (new)
- heartbeats/relays + `9ad7a2e` (my compact verdicts relayed from source branch)

## Battery results @ `99ca3c7`
- `tsc --noEmit` — **PASS**
- Unit specs: **20/20 PASS** (export-governance, datatruck-import-state, integration-reconciliation-edge-cases)
- Gate-C scan: **14 violations**, byte-identical, pinned, `ready=false` — payload `874c0e20…`

## Violation triage (14)
| file | count | kind | root cause |
|---|---|---|---|
| `lib/integrations/datatruck-import.ts` | 8 | 4× `unresolved_sql` + 4× `stale_or_unmatched_exemption` (scan-009..012) | the +10-line edit shifted pinned SQL line numbers → **L4 line-pin drift live instance** (documented limitation materializing): pins stale AND accesses re-flagged unregistered |
| `tests/e2e/accessibility-management.spec.ts` | 4 | 3× `unregistered_migration_fixture_access` + 1× `unresolved_sql` | new spec's fixture accesses never registered (same class scan-297/298 fixed last round) |
| `tests/unit/datatruck-import-state.test.ts` | 2 | 1× `unregistered_migration_fixture_access` + 1× `unjustified_target_free_migration_fixture_callback` | new spec, unregistered |

Expected remediation: registry additions (scan-299+) at updated pins + exemption refresh for scan-009..012 — the standard code-then-register cycle. Until then `ready=false` is CORRECT (fail-closed).

## Q3 follow-up — export-allowlist regex gap UNCHANGED
`a028082` added `lib/export-governance.ts` (rate/scope guards on *controlled data exports*) — a **different layer** than `scripts/export-public-allowlist.ts`. Verified the allowlist regex byte-identical since `7f2580c`; live re-test at 99ca3c7: `lib/db.ts`, `app/x/page.tsx`, `scripts/seed.ts`, `db/migrations/0001.sql`, `migrations/…`, `.env.local` all still **PASS** the forbidden-path guard. Q3 finding stands open — mitigants still hold (empty allowlist `[]` + mandatory approvalReference). Also verified in the allowlist script itself: the listed alternatives `db\/|lib\/|app\/|scripts\/` require a TRAILING `/` or end-of-path, so they only block bare dir names — never `dir/file` paths. The `a028082` hardening does not interact with this gap.

## Verdict
`99ca3c7` — tsc PASS, 20/20 specs PASS, scan reports **14 violations (correct fail-closed)** = registration debt on new surfaces. Q3 export-governance gap confirmed still open.

*Filed by Rob — verification lane.*
