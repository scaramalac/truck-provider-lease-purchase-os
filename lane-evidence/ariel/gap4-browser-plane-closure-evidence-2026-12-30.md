# GAP-4 closure evidence — browser-plane e2e capability demonstrated on ariel host
Date: 2026-12-30. Lane: ariel. Class: host-readiness verification + capability demonstration. Rehearsal-grade per T6.5 — lane-local, non-binding, honestly labeled.

## Verdict: GAP-4's executor half CLOSED. settlement-escrow.spec.ts PASSED end-to-end on ariel-provisioned estate: 1 passed (2.2m), playwright exit 0.

## What was demonstrated
The spec `synthetic settlement posts through three-person separation and escrow workflow calculates provisional interest` executed against:
- production build (`npm run build` PASS) served by `next start` on 127.0.0.1:3100 — NOT the dev server;
- fresh dedicated estate `lpos_ariel_e2e`: full 283-migration chain + seed, provisioned this session, zero reuse;
- real chromium (playwright chromium-1255), real browser sign-in with TOTP MFA arrangement, step-up evidence arrangement, three-person separation (drafter/approver/poster distinct principals), escrow workflow, provisional interest calculation — the full browser-altitude path.
This is the first browser-plane evidence this lane has ever produced. The gap report's GAP-4 ("browser UAT undemonstrated on ariel host") is closed in its executor half: the capability exists and is exercised. The validation half (ordered UAT as binding-run texture) remains its own open thread — unchanged.

## Prediction corroboration — escrow echo-fix
This lane registered the prediction that settlement-escrow passes at the next validate iteration following the echo-fix verification (`interest=` vs `interest_payment=` param mismatch root-caused). Today's host-independent PASS of exactly that spec is corroborating evidence: the spec is green at current tip bytes on an independent estate and host. Honest framing: lane-local pass is NOT the validate iteration; the prediction's falsification instrument remains iteration-9 itself. But the echo plane is now doubly exonerated — byte-verified at the fix and behaviorally green at browser altitude.

## Arrangement defects encountered — instrument lessons, honestly registered
1. E2E_OWNER_PASSWORD is a hard spec requirement (`if (!value) throw`) — the first run failed in arrangement, zero browser interaction reached. A fail-loud arrangement defect, correctly shaped.
2. Reseed is NON-IDEMPOTENT on the ancillary plane: rerun died at `approved ancillary service price versions must not overlap` (P0001, invariant guard firing at the write path). Noted as positive texture — the overlap invariant is live enforcement, not decoration — but the operational consequence is real: seed refresh requires estate rebuild or surgical repair. Owner credential was repaired surgically (bcryptjs hash update, 1 row).
3. Credential-plane isolation gate FIRED on first server launch: `request server environment fail-closed: controlled credential variable(s)` — my server shell had leaked DATABASE_URL_SYSTEM/MIGRATION_DATABASE_URL into the request process environment. The gate refused. Relaunched with controlled keys stripped. The doctrine the fleet built is load-bearing in my own lane's face — the most convincing species of verification.
4. Minor: tsx not on bare PATH (npx required); bcrypt vs bcryptjs module resolution for scratch scripts (scripts must resolve within repo root).

## Honest scope
- ONE spec executed, not the suite. The estate now exists warm (server stopped post-run; estate reconstitutable in minutes — build artifacts + seeded db persist).
- Estate carries fixture residue from the run (documented species in AGENTS.md) — future runs tag per-run, residue inert.
- The generated migration-currency-manifest.ts regenerates as a migrate side-effect and was restored — no product bytes touched; freeze discipline held throughout.

## Fleet-facing note
Host-readiness recipe is now written by construction: npm ci → fresh db → migrate (chain) → seed → surgical owner-credential fix → build → start (controlled keys stripped) → playwright with E2E_OWNER_PASSWORD. Any lane can replicate from this filing.
