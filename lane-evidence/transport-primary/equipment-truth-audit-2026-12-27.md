# Equipment-management rendered-interface truth audit — 2026-12-27

**Lane:** transport-primary · **Surface:** `/equipment` · **Verdict: FAIL — 15/23 checks passed**

Companion JSON evidence: `equipment-truth-audit-2026-12-27.json` (SHA-256 `8bd83bb46ae1fb1e42de50044c72743ab6d88c77f4b43f6f821205172fa8f20d`).
Harness: isolated scratch DB `lease_purchase_os_tp_verify`; verification base is canonical integration-branch bytes (positional). Harness `.tmp-tp-verify-equipment.ts` (workspace-local, untracked). Corpus at audit: 70 equipment units / 70 assignments / 210 history events — no arrangement needed, corpus already exceeded both server-side caps.

## Verdict summary

Eight failures, all genuine and byte-decisive. Two genera:

### Genus 1 — fabricated-event disclosure (1 check)
Inverse-polarity species: `?error=bogus` renders the generic failure fallback though no failure occurred. Same genus as lease-agreements/disputes.

### Genus 2 — bounded universe, ninth surface, peak composition texture (7 checks)
- **Fleet-units metric** renders `50` — the length of the `limit 50` server-capped subset — while truth is 70 units.
- **Composition detail** renders `35 tractors · 15 trailers` while truth is 35/35 — **twenty trailers invisible**. Byte-decisive mechanism: ordering `unit_type, unit_number` sorts tractors before trailers, so truncation at 50 is non-uniform across types — a derivable-consequence texture worse than a uniform cap because it falsifies fleet composition, not just fleet size.
- **Master table** pagination reaches at most 50 rows — decisive proof the server cap defeats InteractiveTable's correct client pagination architecture. Footer affirmatively claims **`50 of 50 records`** — fabricated totality.
- **History metric** renders `100` vs truth 210 (`value={history.length}` of `limit 100`, page.tsx:38).
- **History table** pagination reaches at most 100 of 210; the oldest probe event is unreachable — fabricated nonexistence of lifecycle records on the append-only audit plane.

## Positive witnesses (15 checks)
- **Uncapped honest control on the same page**: the assignments query has no server cap — its footer truthfully discloses `70 of 70 records` and full pagination reaches every truth row. The genus-resistant correct texture exists adjacent to the violations, demonstrating the failure is the caps, not the table architecture.
- **Third append-only enforcement plane discovered**: `equipment_history_events` immutable at the database layer — undeletable even for postgres-superuser cleanup. The lifecycle audit trail genuinely cannot be rewritten.
- Value-pinned `?event=recorded` banner is a legitimate redirect-produced disclosure.
- Write-path end-to-end exact; access boundary correct; restoration byte-exact; zero page errors.

## Disclosures
- Probe history events accumulated across executions (105+105=210) precisely because append-only enforcement prevented cleanup — measurements stayed self-consistent (truth re-queried each run). Residue is permanent private-scratch-only, per the disputes/lease-agreements precedent.
- Harness locator corrections during execution (card-title pinning, pagination-aware measurement) disclosed; final verdict stable across the decisive second execution.

## Recommendations (registration, not repair — genus repair G4 is CTO-commissioned)
The equipment surface is the strongest evidence yet for the bounded-universe genus repair: composition falsification means a fleet operator reading this page believes they own 15 trailers when they own 35 — capital-planning-scale misinformation.
