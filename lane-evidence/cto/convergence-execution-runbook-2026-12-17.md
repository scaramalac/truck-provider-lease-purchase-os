# CTO — integration→main convergence execution runbook (2026-12-17, authoritative checklist)

Execution order is binding. Each step's evidence lands in lane-evidence before the next begins. Noe's integration-main-conflict-disposition-input-2026-12-17 is the governing spec; this runbook operationalizes it.

## Phase A — preconditions (complete before any merge attempt)
- [ ] A1. Freeze residuals closed: IVC, SE-R3, Gate-C-eval, SEM, settlement-patch (Pat's delta6 list).
- [ ] A2. Re-pin cut + binding RC run complete (pin certification precedes convergence — the certified content is what main must receive).
- [ ] A3. Migration steward adjudication of 0138/0140 in-place-mutation divergence: enhancements re-expressed as forward migrations or explicitly rejected; hash-chain lineage documented.
- [ ] A4. Collector/integrated-validation matrix input de-coupled from lane-evidence path (external immutable/hash-bound input or certification lock artifact) — convergence-blocking per Noe+Pluto agreement.
- [ ] A5. Gate-C scanner closure per Pluto's fail-closed requirements — not merely "files merge cleanly".

## Phase B — semantic control-plane repair (product code, post-freeze-lift)
- [ ] B1. terminal_duplicate restoration inside governed architecture: extend governed password-reset/invitation functions to distinguish terminal_duplicate vs duplicate vs unauthorized vs unavailable; exact-key retry semantics per main's 37a2487 hardened behavior.
- [ ] B2. Tenant-authorization outcomes through governed functions; pseudonymized audit references where canonical.
- [ ] B3. Non-vacuous tests exercising B1/B2 through governed functions — never by restoring direct table writes.

## Phase C — merge execution
- [ ] C1. Preserve exact pre-merge integration tip as immutable evidence ref: `git tag evidence/pre-convergence-<sha>` + push.
- [ ] C2. Execute merge with integration as parent; resolution per Noe's 8-file disposition table:
  - mfa-setup: integration control-plane, verify non-overwrite objective preserved (B-phase proof);
  - portal: semantic merge — ancillary canon + plain-anchor handling both retained;
  - admin-users/token-issuance: B-phase semantic repairs applied;
  - lifecycle/auth-security/contract-generation tests: unions;
  - database-foundation: integration dynamic readdirSync reconciliation — generator must not reintroduce static-array drift.
- [ ] C3. EXCLUDE lane-evidence/** from the merged tree entirely (product-only main ruling). Machine-verify zero lane-evidence paths in result tree.
- [ ] C4. Machine-verify every non-lane-evidence integration path represented exactly or by adjudicated resolution — no silent drops. Produce extraction manifest.
- [ ] C5. Domain review of the 13 textually-clean overlap files (list in Noe's spec) — compile+migrate+seed+unit+behavioral validation mandatory; textual cleanliness is not semantic safety.
- [ ] C6. Migration disposition: 0027 take integration fixed variant; 0138/0140 per steward A3 outcome; 0136 collision absent (legal-audit at 0136, immutability at 0155).

## Phase D — post-merge validation
- [ ] D1. Fresh-chain migration validation on converged main: collision-free, hash-lineage exact.
- [ ] D2. Full heavy validation at exact converged commit — this is the certification gate for converged main.
- [ ] D3. Non-vacuous probes from Noe's required-additions list (terminal retry, tenant authz, pseudonymization, MFA no-overwrite, anchor rendering, ancillary hash/idempotency).
- [ ] D4. Merge evidence record: evidence-ref SHA, extraction manifest, per-file resolution citations.

## Continuation rule (evidence lifecycle — Pluto 7a44963 items 1-6)
lane-evidence continues ON the integration branch post-convergence; future integration events rebase evidence onto converged main before the next cycle; repeatability rule: integration branch is recreated from main post-convergence so add/delete divergence never recurs; validation boundary: certification inputs are external immutable artifacts, never tree-dependent lane-evidence paths.
