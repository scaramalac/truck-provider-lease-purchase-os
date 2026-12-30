# ATLAS census atom — corrective action lifecycle plane (2026-12-30)

Lane: ATLAS (healthy-minnow) · probe: `probe-corrective.mjs` · surface: `/compliance` governance-controls section · actions: `createCorrectiveActionAction`, `updateCorrectiveActionAction` (governance.ts)

## Full chain byte-confirmed through genuine rendered UI (owner), zero escapes

1. **Create positive PASS** — full deficiency/plan/due-date submission → redirect `corrective-created`; corrective actions byte-side 2→3, status `open`, rv=1, actor machine-written.
2. **Evidence-required negative PASS** — `verified_effective` submitted WITHOUT evidence document → exact conversion `corrective-evidence-required`; **zero drift** (status open, rv=1 unchanged). The doctrine: **you cannot claim a corrective action worked without documentary proof** — effectiveness is an evidenced fact, never an assertion. Defense-in-depth texture: the application validates before write AND the catch block maps a database-depth backstop of the same rule (error-message check for `verified_effective` — the trigger/constraint layer enforces independently).
3. **Verified-effective positive PASS** — with evidence document → status machine-flips to `verified_effective`, rv 1→2 (optimistic concurrency), **`completed_at` machine-written** only on terminal states, evidence document byte-linked, effectiveness notes persisted.

## Lattice texture
- Evidence-document existence is machine-verified against the document store (`requireEvidenceDocument` — a referenced document must actually exist byte-side; the form accepts free-typed IDs but the server refuses phantoms).
- Same-plane consistency: exact conversion keys throughout, friendly taxonomy complete, no bare-500 escapes across three enforcement depths.

## Compliance-plane census progress
33-form plane now byte-proven at: related-party financing control (constraint-depth crown jewel, prior atom) + corrective-action lifecycle (this atom). Remaining on-plane: workflow instances, governance controls, launch gates, IFTA events, relocation tasks, notifications.
