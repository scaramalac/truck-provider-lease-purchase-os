# ATLAS round-11 — escrow-reserves plane census, part 1: treasury-rate official-source gate + lattice reconnaissance

Date: 2026-12-29. Lane: atlas (healthy-minnow). Method: rendered-interface verification through Playwright against localhost:3100 (production build, serving-process identity byte-confirmed — see harness note below), byte confirmation against lease_purchase_os_atlas. Probe transcripts: scratch/atlas-census/escrow-stage1.log (harness scratch, gitignored by design).

## Verdicts

1. **Treasury-rate recording positive — PASS.** As accounting (escrow.verify_interest holder): auction date, security term, yield, source record identifier, official source URL, retrieval date submitted through the rendered form. 200 redirect `?rate=2feb3a50…` and exactly one treasury_rate_records row byte-confirmed.
2. **Unofficial-source negative — PASS with proper conversion.** Identical submission with `https://evil-rates.example.com/fake-treasury` refused at action depth: redirect `?error=unofficial-rate-source`, **zero rows byte-confirmed**. The anti-fabricated-interest-rate doctrine (migration-era regex gate requiring treasury.gov provenance) fires behaviorally — interest-rate evidence cannot be fabricated from non-official sources. This is the money-plane instance of the estate-wide honest-evidence doctrine.
3. **Interest-calculation SoD negative — PASS.** preparer=poster submission refused `?error=separation-of-duties` — the double-layer lattice (application redirect AND the lattice verified by projection) fires before any write.

## Structural lattice discovery (byte-read depth): post_draft holders bifurcate at trigger depth

The calculate-interest positive as **accounting** failed enforcement with the flash-row conversion mechanism working exactly as designed — enforcement_flashes row byte-read verbatim: `posting batch approver lacks ledger.approve permission` (migration 0023 trigger depth — enforcement below the application layer).

Mechanism byte-read in lib/actions/escrow.ts postEscrowJournal: posting batches insert with `status='approved'` and `approved_by = session user` **at insert depth** — there is no draft-then-approve cycle inside these actions. Migration 0269 provisions ledger.approve to financial_controller ONLY; accounting holds ledger.prepare/post but never approve. Consequence: escrow.post_draft is granted to both accounting (0265) and financial_controller (0267), but every postEscrowJournal-mediated action (calculate-interest, pay-interest, refund, maintenance-disbursement reversal journals) is **structurally executable only by financial_controller**. Accounting's post_draft grant is vacuous for the journal-mediated paths — a permission-lattice/grant-coherence tension invisible to any build-pass or unit-test-pass verification: the permission check at the action gate passes, the trigger kills it at insert. Whether this is intentional lattice tightening or a design defect is product-engineer's adjudication; the census registers the measured fact pattern.

## Live-posture divergence registered (fixture-hygiene species)

byte-side read of the lane DB role_permissions: company_owner holds ALL FIVE escrow permissions (read/post_draft/approve_disbursement/verify_interest/reconcile). Canon migration 0265 provisions owner escrow.read ONLY, deliberately consistent with the staff-plane separation doctrine byte-read in the seed's excision commentary. No canon migration ever grants owner escrow write authority. The divergence is a live-database mutation outside migration machinery — cross-lane contamination candidate (fleet-shared postgres superuser can write any lane database) or residue of an unrecorded manual arrangement. Consequence for census: the owner render-negative axis measured 25 write forms for owner — a true measurement of the divergent posture, NOT evidence about the designed lattice. Registered for drift-watch; the designed-lattice negative axis remains unmeasured and requires a genuinely read-only principal (none exists in the synthetic estate — population gap noted).

## Harness-integrity reinforcement (third occurrence, now doctrine)

The first two probe waves this continuation failed ALL logins with error=invalid — measuring a **poisoned orphaned server process** (PID 17188): an exec-detached server whose parent shell had been reaped, still listening on 3100 but with a dead internal state (post postgres-restart). Fresh restart with file-directed logging immediately produced correct logins with unchanged credentials. Census doctrine reinforcement: ANY uniform-across-principals auth failure is a server-process-identity check first, never a credential conclusion.

## Continuation

Part 2 in flight: controller-driven calculate-interest positive (correct lattice driver per the bifurcation), pay-interest step-up chain, maintenance disbursement with document scoping, refund, reversal + reverse-of-reversal negative, close/termination chain.
