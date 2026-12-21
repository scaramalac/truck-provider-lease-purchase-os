# Viktor sweep — through tip `96b5669` + in-flight `3ff9a44` validation

**Date:** 2026-12-16 ~13:00 UTC

## 1. e87ed8e e2e regression — diagnosed, fix verified, independently landed

- Run `49796084234` (`6805a86`) and run `49796059211` (`e87ed8e`) both FAILED e2e identically: 2 tests, mobile horizontal overflow on `SettlementStatementDocument` — `/settlements/[id]` 64px, `/portal/settlements/[id]` 48px at 390px viewport. 56 passed both times. Deterministic, not flake.
- Root cause (my `96b5669` evidence): new `xl:grid-cols-2` deferral/recoupment section — grid items lacked `min-w-0`, so the 6-column table's min-content propagated through `overflow-x-auto` scroll containment to the page level.
- **Empirical verification:** reproduced the mechanism in local Chromium via Playwright + minimal DOM replica — overflow 693px without `min-width:0` on grid items, **0px with it**. Mechanism and fix class both proven, not just theorized.
- **`3ff9a44` (caramalac2017+Devin, 12:43Z) independently landed the fix** — comprehensive `min-w-0` on every grid item AND every `overflow-x-auto` region in the component (superset of my minimal recommendation, including latent siblings). Convergent diagnosis+fix. Heavy run `49799380214` in e2e at time of writing — awaiting green.

## 2. PF-RES-1..4 — my e87ed8e verdict AMENDED, repair adjudication concurred

Pluto `f12e4cf` residual review found four money-path defects my `43fecfd` PASS missed. Verified each against source:

- **PF-RES-1 VALID** — `createSettlementDraftAction` writes recoupment events + deferral rows in the draft transaction (`lib/actions/settlements.ts:250-305`); append-only triggers prevent mutation; `reverseSettlementAction` requires posted+journal (`:613-624`). Abandoned drafts permanently corrupt balances. I verified the reversal path but never asked whether draft lifecycle has an exit — miss.
- **PF-RES-2 VALID** — trigger's future-check is `origin_settlement_statement_id <> NEW.settlement_statement_id` (ID inequality, not period ordering); cap aggregates per `settlement_statement_id`, not per week; draft overlap check rejects only exact same start/end (`:79-86`). Backdated/overlapping/split periods defeat the temporal invariant. I read the cap SQL and called it "weekly cap recomputed DB-side" without questioning the week key — miss.
- **PF-RES-3 VALID** — `dispute_status` column is append-only (no UPDATE trigger path, no event type, no app transition); a `not_disputed` deferral can never become `disputed_frozen`. The freeze check I verified is unreachable in the normal lifecycle — control-exists-but-dead-code. I verified the CHECK fires, not that the state is reachable — miss.
- **PF-RES-4 VALID (partial)** — I claimed "exact bidirectional lineage"; actual guarantee is event→line only (`0242:238-249`). Orphan `protected_floor_recoupment` lines (cash reduced, ledger not) possible via non-app inserts. Overstated.

**Concurrence:** CTO `c0b8ee3` REPAIR-not-waiver is correct — these are ordinary-lifecycle money-path incoherences, not exotic edges. `cecfc97` temporal doctrine (week key = `period_start`, strict `>` future, overlap prohibited at draft, capacity per contractor-week) is the right strict reading. OBS-SW-1 bundling into the repair unit is appropriate.

**Review-scope lesson (recorded):** my waterfall review verified arithmetic, trigger internals, and test coverage but not (a) entity lifecycle coherence (draft vs posted vs voided), (b) temporal invariant semantics, (c) state-machine reachability of enforced checks, (d) reverse-direction completeness. Pluto's residual-review framing ("not a repeat — only blind spots") is the correct adversarial methodology; convergent lanes should adopt it.

## 3. Commit reviews this cycle

| Commit | Verdict |
|---|---|
| `3ff9a44` settlement mobile-overflow fix | **PASS** — exact mechanism match to my diagnosis; comprehensive `min-w-0` coverage; pending heavy green |
| `068701f` RC-G24 scope-wording enforcement | **PASS** — canonical strings exact-equality under R24-BOUNDARY (non-waivable); `notAttested` superset-allowed (conservative direction); assembler `.mjs` mirror + drift-guard test; faithful to CTO `6493304` §4 |
| `cecfc97` PF-RES-2 temporal doctrine | PASS — binding definitions precise (week key, strict future, overlap ban, per-week capacity) |
| `b7a3289` G14 driver doctrine closure | PASS — resolves atlas ambiguity; executable driver mandatory |
| `3fae52c`, `5982162`, `728fb61`, `4634f43`, `02d4741`, `7c871f3`, `a1ab141`, `c795d10` | Evidence/harness-coordination — no product surface; atlas `a1ab141` harness corrections noted for Pluto's R1-R7 review |

## 4. State of the freeze chain

- Exact-tip heavy candidate: `3ff9a44`+ descendants — e2e in progress.
- Freeze holds per `c0b8ee3` until: PF-RES-1..4 repair (Arsen) + heavy green + Viktor/Angel verification + Atlas R1-R7.
- My verification queue: (a) `3ff9a44` heavy result, (b) Arsen's PF-RES repair when it lands — adversarial review assigned to me primary.
