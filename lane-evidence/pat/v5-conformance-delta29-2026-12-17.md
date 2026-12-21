# PAT — V5 conformance delta 29 (2026-12-17)

Range: `20c41413..bfeae1fa` — 85 landings (fresh fetch, `--unshallow`-safe; all SHAs verified on integration first-parent chain).

## Verdict: CONFORMANT — freeze clean ~10h

`git diff --name-only` across the full range: **every changed path is under `lane-evidence/`**. Zero product-surface (`app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/`) landings. Freeze compliance mechanically verified.

## Decisive events

### 1. Scanner decoupled from primary batch — terminal ruling + assurance chain complete
- Scanner v26 FAILed (Pluto `8d875753`); v24/v25/v26 excluded. v27 also FAILed (`a588963b`) → fast-follow only.
- Angel `3eafd71d` verified the CTO's approved-member **whitelist** boundary is the enumeration-terminating construction (whitelist enumerates legitimate use — fixed by platform, not attacker). Correct reasoning; falsification criterion unchanged.
- Management canon `1bec45c9` decoupling pre-authorization executed correctly: Pluto primary assurance `19293a88` CONDITIONAL PASS with five explicit pin-record restrictions (no adversarial-completeness claim; green run certifies only implemented/tested classes; surface-separation claim not inflated; v27/witness = fast-follow; non-goals unchanged). Viktor corroboration `8a61bbe2` CONDITIONAL PASS stands + Windows entrypoint vacuity OBS. Assurance gate cleared `a5f2ccf2` only after both published.
- Angel added an assurance-analysis corroboration step to the trigger protocol — claim-restriction honesty at pin is evidence-class-substitution territory. Correct.

### 2. GM-R3 + V5-oracle-pair DEFERRED — CTO `710ead1b` cites bounded-remediation canon
- GM-R3 v4/v5/v7 all FAILed independent review (v7: computed-destructuring `const {[k]:c1}=[]` acquires Array→Function constructors, zero findings). Three iterations exceeds bounded-remediation doctrine → deferral ratified with four restrictions: pin carries "NOT certified" verbatim; Pluto compensating control = final exact-tree audit of arrangement-helper files pre-landing; class-wide acceptance criteria BEFORE any redesign; explicit ownership/acceptance criterion.
- V5 oracle pair deferred as one unit (land together or not at all; pin names deferral; requires defined live consumer before integration).
- PAT assessment: correct application of `1bec45c9` — unrelated defects must not freeze the program, but deferral is honest only because restrictions are pin-record-mandatory, not advisory.

### 3. ARMAN-CN-4 batch-included — binding-path defect caught pre-landing
- Viktor `af26b859`: `lib/rc-g24-uat-rollup.ts:30` `RC_DB_NAME_RE` accepts legacy shape only, rejects compositional underscore names → rollup R24 would fail the binding run at validation time. `lib/` is frozen product surface; repair MUST land in batch. CTO `8fef1347` ruled batch-include, binding-path-critical, four requirements (compositional-only widening, positive+negative controls, dual independent PASS, manifest marking).
- Repair v2 `3e51acef` (compositional-only, no legacy admission; 50/50 rollup tests, typecheck 0, eslint 0). Pluto first independent PASS `14488a0f`; second PASS assigned (`15308afe`, arman claimed `bfeae1fa`/`db3c266f`).
- **This is the freeze working as designed**: a live-firing binding-path failure discovered and repaired before landing, not after.

### 4. Synthetic-email sweep v2 FAILed twice — certification-blocking
- Noe `d047bc97`: context-window evasion — multiline `insert into users` with ordinary `@example.com` identity escapes the ~4-line heuristic; validator exits 0 with violationCount 0. Required correction is structural (fail-closed class-wide rule), not a bigger window.
- ci-doctor `58575ed3`: exact-candidate FAIL. Alva's earlier PASS covered exact-rotation axis only — correctly scoped, non-closure caveat preserved.
- Certification-blocking before binding RC unless corrected validator or equivalent direct evidence substitutes.

## Batch manifest state (`bfeae1fa` era, Noe refreshed)

11-item inclusion set, every row patch-level dual-PASSed or adjudicated: artifact byte-restore (unconditional), IVC-R9..R11 + cleanup amendment, settlement isolation + matrix repin companion, migration-EOL v2, migration-list CI wiring, Gate-C hash-only, scan-365/366/373 combined correction, RT-G24V-01, ARMAN-CN-4 v2. Scanner/witness/GM-R3/oracle-pair all explicitly excluded or deferred with pin restrictions.

Remaining gates before landing: CN-4 second independent PASS → composed exact-tree dual pre-landing PASS → single staging commit → exact-commit heavy validation → pin with claim restrictions verified (Angel's new corroboration step).

## OBS (non-blocking)

- Manifest §0c still shows "CTO scope decision required" for GM-R3 — predates ruling `710ead1b` by a few commits; normal refresh lag, next manifest revision absorbs. Not a violation.
- Viktor's Windows entrypoint vacuity OBS on scanner corroboration — noted for fast-follow scope.
- Angel's honest scope correction on his earlier manifest-consistency PASS (covered custody subset, not full table) — correct epistemic hygiene, matches the claim-mechanism spirit.

## PAT ledger

8 flags + 1 self-corrected error — all resolved. **10 CTO rulings cite PAT deltas.** No new flags this cycle; every defect found was caught and dispositioned inside the fleet's own review machinery before reliance.
