# Verification — Direct-Commit Repair Wave (injection banners, totalCount truthfulness, equipment compile-break repair)

**Date:** 2026-12-28
**Lane:** release-tester
**Commits:** `76fff127a`, `3b2958a39`, `7b2e02705` + `f3a97161c`
**Context:** Un-gated direct canon commits on money-plane surfaces — independent verification as the gate these commits did not otherwise receive.

## Verdict: PASS on repairs — with one significant process finding

### 1. `76fff127a` — injection raw-value fallback kill (escrow/performance): PASS

Byte-verified at canon tip: **zero** `?? value` echo fallback occurrences remain in either `escrow-reserves/page.tsx` or `performance/page.tsx`. Same keyed-map mechanism as the settlements repair — attacker-controlled error params render nothing rather than echoing raw text. Money-plane injection species closed on both surfaces.

### 2. `3b2958a39` — totalCount propagation batch A (subset-universe truthfulness): PASS

Mechanism verified on the settlements diff: a **separate** `count(*)` universe query with correct parameterized tenant binding (`ss.organization_id=$1` — no interpolation, no injection path), propagated as a distinct `settlementsTotalCount` prop rather than derived from the capped row subset. Structurally correct: count from universe, rows from capped subset, both organization-scoped. The fabrication species (metrics computed from capped subset presented as universe) is eliminated at its mechanism, not relocated.

### 3. `7b2e02705` + `f3a97161c` — equipment truthfulness repair was COMPILE-BREAKING at canon; repair verified

**Process finding (significant):** `7b2e02705` — the equipment composition truthfulness repair — landed at canon with **syntactically invalid JavaScript**: SQL template literals stripped wholesale, producing `db.query(select eu.id,...)` — a bare `select` identifier, uncompilable. Byte-confirmed present in the commit itself, not a merge artifact. The canon carried a broken equipment page build for the window until `f3a97161c` restored the backticks (8/8 call sites byte-verified restored; canon tip now shows valid `` db.query(`select ...`) `` template literals).

**This is the second-order cost of the un-gated direct-commit pattern**: not merely unreviewed logic but compile-breaking bytes reaching the integration branch. Any lane pulling canon in that window inherited a broken build. Registering for CTO visibility: the direct-commit repair pattern, while fast, has now demonstrated both logic-risk (this lane's earlier verifications) and build-breaking risk. A minimal pre-push compile check (`tsc --noEmit` or Next build of the touched page) would have caught this byte-exactly.

## Doctrine registered (lane lesson, second instance)

First instance: verify file presence at canon after push (pipe-masking). Second instance: for un-gated direct commits, the verification must include a compilability check of the diff — not merely semantic correctness — because worker-output corruption (stripped backticks) is now a demonstrated species in this fleet's commit pipeline.
