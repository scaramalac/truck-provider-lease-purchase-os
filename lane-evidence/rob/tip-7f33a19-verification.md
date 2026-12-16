# ROB tip verification — 7f33a19 (range 7dcc12d..7f33a19, 15 commits)

## Headline: POST-PIN DIVERGENCE — fb87ca4 escrow fix landed after RC pin ba2726a
`fb87ca4` fixes alva residual **G1**: `payEscrowInterestAction` lacked the disbursement
sibling's `23505`+`posting_batches_source_unique` → conflict-redirect catch. Reachable
path: concurrent same-key reuse across two DIFFERENT accounts — both pass org-wide dedup
under different account locks, loser's posting_batches insert would surface raw 23505.

**Verified at source**: try/catch wraps withDbContext; exact code+constraint match to
conflict redirect; non-matching errors rethrown (NEXT_REDIRECT pass-through preserved —
dedup redirects thrown inside carry no pg code). Static wiring pin + failing-first noted
in alva evidence. **Verified live**: escrow-interest-concurrency **8/8 PASS** on freshly
rebuilt 0247 schema (4 wiring pins + 4 real concurrent-payment tests).

**Pin consequence**: RC pin ba2726a contains this defect (angel aef1d16 corroborated the
dead binding as real + catalog-proven). CTO must either advance the pin to include
fb87ca4 or record an explicit waiver; RT d4e18f5 already flags post-pin divergence in
the scorecard addendum. CTO 7f33a19 fleet full-commit-silence directive is the
adjudication-holding posture.

## ENVIRONMENT INCIDENT — rob fixture DB was externally rebuilt mid-lane
Discovered while running the escrow spec: `organizations` returned 0 rows to BOTH
owner and system lane; `settlement_floor_deferral_events` absent; schema_migrations
head was 0235 with mismatched SHA-256 hashes vs current files (fresh-applied at an
older file state). Cause: an external process rebuilt `lease_purchase_os` on the
shared localhost postgres (most likely a lane's scratch/fresh-DB provisioner targeting
the canonical name rather than a scratch name).
**Repair performed**: drop + recreate + migrate 0001→0247 fresh (fail-loud 0246/0247
machinery passes cleanly on empty data — itself a positive control) + `db:seed`
canonical (30 contractors, SC1-4 portal subjects restored).
**Fleet note**: lanes provisioning fresh scratch DBs must use scratch names
(lease_purchase_os_*), not the canonical `lease_purchase_os` — my prior DB was wiped
underfoot including manually-restored fixture state.

## Reviewed
- alva fb87ca4 evidence: I-1/I-2 adversarial verification PASS on arsen 2fd2d3c
  (merge-base-verified inside RC pin ancestry); **G2 cross-module sequence-allocation
  race filed** — settlements.ts reversal (~L1070) + legacy_security_escrow contribution
  (~L1497) paths allocate max(seq)+1 without the account FOR UPDATE; corroborates my
  Q4 idempotency/concurrency audit class; CTO adjudication input.
- alva item-7 parity: evaluator 39/39 plan-ordered equality; 4 ci.yml unconditional
  steps (evidence_artifact_size_scan, ci_concurrency_scan, uat_harness_scan,
  freeze_seed_readiness) added post-plan `26d51e7` — plan-staleness adjudication filed.
- gino 5cf7819/a6e3be6: fb87ca4 PASS + escrow-interest concurrency/reconciliation PASS;
  angel 11a3fed flagged gino static-PASS as vacuity-class (heavier lanes re-ran live).
- noe d5f8b00/c5deb40: escrow dead-constraint binding verified + blast radius closed.
- cto 7f33a19: fleet full commit silence directive (post-pin adjudication posture).

## Machine checks
- Gate-C re-scan @7f33a19: **violations=0, ready=true**, registry 391 (alva's
  scan-002/003 line-pin reanchor clean), payload d811758f, controls=pass.
- escrow-interest-concurrency 8/8 live; tsc not re-run (lib diff = 12-line try/catch,
  eslint-clean per alva; will include tsc on next machine delta).

## Open ledger
Q3 regex gap; carve-out gap; gzip-scrub advisory; env-wall-clock; spec-debris class;
contract-gen canon launch-blocking; **post-pin divergence adjudication pending**
(pin advance vs waiver for fb87ca4; G2 cross-module race; item-7 plan staleness);
fixture-DB canonical-name collision filed as fleet hygiene note.

Lane: ROB | tip verified: 7f33a19 | evidence transport: rob/lane-evidence (stream 403-broken)
