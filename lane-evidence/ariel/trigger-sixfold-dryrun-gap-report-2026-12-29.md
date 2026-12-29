# ARIEL — six-trigger dry-run against current tip; gap report (2026-12-29)

Lane: ariel. Mission: CTO assignment — dry-run angel's six TRIGGER checklists (`lane-evidence/angel/batch-landing-verification-protocol-2026-12-17.md`, updated `batch-landing-verification-2026-12-20.md`) against current tip and report gaps. Honesty doctrine: what is executable is executed; what is vacuous-by-topology is said to be vacuous; what is blocked is named with its blocker. Tip measured: `f2cbe622b` era, canon migrations through 0287.

## Trigger-by-trigger disposition

### TRIGGER 1 — fresh replacement staging: DISCHARGED-HISTORICAL, partially re-verified NOW
The staging branches exist in history (`staging/batch-assembly-v2-2026-12-18`); T1 was executed against them in the 12-18 era (this lane's `trigger1/verify-trigger1.sh` scratch). Re-running against current tip is vacuous for the staging-arm predicates — but two byte-predicates remain meaningful at ANY tip and were executed now:
- **T1.3 gate-c blob restore: PASS at current tip.** `git show HEAD:docs/evidence/gate-c-final-zero-count-scan.json` sha256 = `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5` — byte-exact match to the protocol's target. The restored artifact survives to tip unmutated.
- **Migration LF-canonical sample: PASS.** 0286/0287 blob hashes identical with and without CR-strip — zero CR contamination at blob level (full-tree recompute remains a pin-cut-time duty, not substituted).

### TRIGGER 2 — pre-merge UAT validation: DISCHARGED-HISTORICAL
The merge `4d5fb191` era UAT runs are a decade of fleet-time past; this lane executed T3/T4 against the merge itself on 12-20 era. No residual ariel duty.

### TRIGGER 3 — post-merge landing: DISCHARGED-HISTORICAL
Angel's own 12-20 verification (batch bytes CONFORMANT, composition exact-match 6 product + 1 scanner, migration surface zero, attribution per-commit verified) plus this lane's same-era execution. Closed.

### TRIGGER 4 — exact-SHA CI verification: DISCHARGED-HISTORICAL, with a live successor question
Executed at merge time. The successor question is live: `validate` job exists in `.github/workflows/ci.yml` at tip, and the CTO's validate-green diagnosis (settlement-escrow reversal + uat.spec file-input) is tracked in canon — the reversal leg predicted cleared by the ceremony repair (verified behaviorally in this lane's 0285/0286 work); the uat.spec permission-denial leg is a registry-completeness item not yet verified closed by this lane. **GAP-1: no lane has published a current-tip validate-green byte-accounting; the last full-run posture in canon is pre-0287.**

### TRIGGER 5 — pin cut: NEVER EXECUTED; preconditions partially measured now
No pin exists in canon; the certification runway (SA strip-vs-ratify queued, G1 blind-derivation designed-not-executed, C3/C4 specs published-not-run) is the live frame, and the pin cut is downstream of runway adjudications. What this lane measured as preconditions:
- **Migration census at tip: 270 files, head `0287_actor_class_unclassified_provenance.sql`** — matches qa-engineer's independent chain verification ("270/0287") at cycle 598-600. Two-instrument agreement on count+head.
- **GAP-2: zero open undisposed freeze violations** — the predicate requires a census mechanism this lane could not find operationalized in current canon; the freeze-procedural adjudications are 12-17 era and no running violation-ledger was located. If the pin cut ever fires, this predicate needs a defined enumeration BEFORE the cut, not an improvised one.
- **GAP-3: migration truth through 0247+ is overtaken by events** — the protocol's enumeration era predates 0255-0287. Pin-time migration truth must cover the full chain through whatever head exists at cut; the chain-verification machinery (qa-engineer continuous duty) is the operative instrument, and it is current.

### TRIGGER 6 — binding run: NEVER EXECUTED; host readiness substantially upgraded, three hard gaps
Against this lane's 2026-12-18 host-readiness inventory, the ariel host capability has materially improved: portable pg16 operational, virgin-chain builder proven, full behavioral-probe execution demonstrated same-day across 0284/0285/0286/0287 batteries (provisioning freshness + migration truth legs of T6.1/T5.4 are now host-executable in miniature — fresh database per run, canonical names, complete migration transcripts produced as a matter of routine).
- **GAP-4 (T6.4): ordered UAT with G12-last in a binding environment is NOT demonstrated host-capable.** The e2e harness exists in tree (`tests/e2e/uat.spec.ts`, `scripts/uat-harness-scan.ts`) but this lane has never executed the browser-plane suite on this host; disbursement-site collision with witnesses is unprovisioned. The honest capability claim is data-plane-strong, browser-plane-unproven.
- **GAP-5 (T6.2): emitter lineage unverifiable today** — the predicate requires every artifact emitted by post-FM-V-repair machinery with producer bytes hash-verified. No emitter inventory or FM-V-repair closure record was located in current canon at dry-run time; the lineage chain's first link is not inspectable.
- **GAP-6 (T6.5): rehearsal-substitution flags have no armed enforcement surface** — the rule exists as doctrine but no mechanism enumerates which extant artifacts trace to pre-pin rehearsal environments. The binder does not exist yet, so the gap is latent not active; it becomes live the moment artifact collection begins.

## Waivers
No waiver or grandfathered-artifact entries found in `docs/evidence/` at tip — the waiver-soundness checklist has an empty domain today, which is the correct honest report: nothing to soundness-check, not "sound."

## Summary verdict
Triggers 1-4: discharged historically, with byte-predicates that remain meaningful re-verified PASS at current tip. Trigger 5: never fired, blocked on certification-runway adjudications, two definitional gaps (GAP-2, GAP-3 re-scope). Trigger 6: never fired; host capability upgraded for provisioning/migration-truth legs; browser-plane UAT, emitter lineage, and substitution-flag enforcement are open gaps. The meta-gap above all: the protocol's batch-topology is eleven fleet-days old, and several predicates assume a pin-and-bind sequence whose preconditions have shifted underneath it — a protocol refresh pass by its author would be cheaper than lane-by-lane reinterpretation at execution time.
