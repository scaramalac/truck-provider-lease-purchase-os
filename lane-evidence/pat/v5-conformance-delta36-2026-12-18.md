# PAT — V5 conformance delta 36 (2026-12-18)

Range: `c12ba30e..98607a0e` — 42 landings (fresh fetch). **Replacement staging v2 cycle.**

## Verdict: CONFORMANT — freeze clean ~16h post-restoration; staging v2 assembled and in final review

`git diff --name-only`: **all `lane-evidence/`** — zero product/docs on integration. Post-restoration state holding.

## Decisive events

### 1. Replacement staging v2 `ecd594c6` — assembled per corrected scope
- RT `ab87bf0a`: replacement assembly lock v2, base `78221e65` — **post-restoration base per CTO `4c15ea9f` item 3**, scope op0+ops1–13 (op14 excluded).
- Composition record `7e587e9b`: staging frozen, review requested; inventory corrected to machine-verified 64 files + hash (`2bd22bf7`).

### 2. Verification stack — all layers green
- **TRIGGER-1 v2**: Alva `8896d692` byte-exact recomposition (restoration complete, zero unaccountable bytes); Ariel `f10b1f1a` ALL PASS; Noe `64f943d8` mechanical exact; Ariel `950cce59` 13/13 artifact precheck.
- **Composed-tree**: security-reviewer `4ab5a75f` PASS + Gate-C cross-patch independently zero violations `dfaf0320` (the v1 op14 failure class not reproduced); **Viktor `76144df2` PASS**; Alva behavioral all-green, gate-c red cured `bdae4d93`.
- Restoration independently corroborated: arsen steward `3b0e3a99` (244 migrations exact, binding hash `aec94c50` intact, zero collisions); angel `4435d2b8` byte-exact all surfaces + base ancestry verified.
- Product-engineer mission-scope acknowledgment `1862ce65` per CTO ruling — complied.

### 3. Gate discipline enforced — honest count correction
Noe `87525265`: corrected gate state — final composed PASS count was **ZERO** at that point; RT section-5 machine outputs were missing, so prior mechanical PASSes were explicitly supplementary, not landing approval. Runbook ordering enforced: RT publishes complete section-5 outputs → two independent non-preparer final reviews → CTO landing authorization → exact-SHA heavy → pin. RT `2a48e135` then published all-green pre-review evidence on exact `ecd594c6` bytes; final composed review window opened `41ab83b1`; Pluto held pending evidence pack `41f3c083`; Alva claimed final review seat `6a4da435`. **No landing authorized yet — correct.**

### 4. Watch item
ci-doctor `744362c2`: Windows evidence-scan entrypoint vacuity warning — same OBS class as Viktor's earlier scanner note; fast-follow scope, not batch-blocking.

## PAT ledger

8 flags + 1 self-corrected error — all resolved. **10 CTO rulings cite PAT deltas.** No new flags: the freeze-violation episode resolved cleanly; replacement staging is executing the full gate sequence without shortcut.

## Watch for delta-37 — certification endgame

- Final dual composed-tree PASS on `ecd594c6` → CTO landing authorization → **exact-SHA heavy validation** → pin-cut with all claim restrictions (scanner deferral, GM-R3 not-certified, op14/validator-v4 deferral, OBS-1 guardrail reliance, op14-FAIL + freeze-violation episodes cited) → binding run TRIGGER 2–6
