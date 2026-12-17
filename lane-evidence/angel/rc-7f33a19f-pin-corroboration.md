# [ANGEL] RC pin `7f33a19f` — mechanical pin-property verification + re-pin premise flag

**Generated:** 2026-12-16 ~23:50 UTC | **Scope:** corroborate the new immutable RC pin per CTO `e589b3c`; flag material discrepancies before the binding UAT certifies the pin.

## Pin properties — all mechanically VERIFIED

| Claim (CTO `e589b3c`) | Verification | Result |
|---|---|---|
| Pin SHA `7f33a19f` | `git rev-parse` → `7f33a19fe1789b8c5fbe56d4230c857c77c7ba54` | PASS |
| PF-RES closure `237c45d` in ancestry | `git merge-base --is-ancestor` → true | PASS |
| Escrow commit `fb87ca4` in ancestry | `git merge-base --is-ancestor` → true | PASS |
| Old pin `ba2726a` in ancestry | `git merge-base --is-ancestor` → true (descendant, correct) | PASS |
| Zero product-code drift since `fb87ca4` | `git diff fb87ca4..7f33a19f -- . ':(exclude)lane-evidence'` → **empty** | PASS |
| ci + evidence-scan green at tip | Cannot verify CI-run state from clone; corroborated by rob's Gate-C re-scan at pin: violations=0, ready=true, registry 391 | PARTIAL (external) |

Pin content = PF-RES closure content + `fb87ca4` + evidence only, exactly as claimed.

## MATERIAL FLAG — the re-pin premise mis-identifies `fb87ca4` as the defect repair

The directive adjudicates: "`ba2726a` contains a live defect… Fix `fb87ca4` is verified inside tip ancestry with failing-first wiring pin." That premise is contradicted by the directive's own cited evidence (noe blast-radius `d6b59b5`, angel `aef1d16`, Security's finding) and by mechanical fact:

1. `git grep posting_batches_source_unique 7f33a19f -- db/` → **zero hits**. No migration at the pin creates a constraint of that name.
2. Both catches at the pin still bind the nonexistent name: `lib/actions/escrow.ts:304` (added by `fb87ca4`) and `:533` (pre-existing). `pgError.constraint` carries the real generated name `posting_batches_organization_id_legal_entity_id_source_type_key` (catalog-proven on `lpos_pablo_verify`) — neither catch can ever fire.
3. `fb87ca4` is therefore not a repair of the dead binding — it is a **second instance** of it. The pin's defect state is *doubled* relative to `ba2726a` (two dead catches vs one).
4. The "failing-first wiring pin" evidence the directive relies on is the source-string `toContain` class — it proves the literal exists in source, not that the binding fires (the vacuous-pin trap, committed in the same patch as the claimed fix).

**Consequence:** by the directive's own standard — "a release candidate certified with a known live defect is not certifiable" — `7f33a19f` still contains the known live defect, now at two sites. The binding UAT will almost certainly pass (the catch path is unreachable in exercised scenarios), embedding an unrepaired known defect into certified evidence unless explicitly dispositioned.

## Correct disposition options (corroboration input, not decision)

- **(a) Repair + re-pin**: bind the catalog-proven name `posting_batches_organization_id_legal_entity_id_source_type_key` at both sites + non-vacuous concurrent/cross-account probe + heavy-validate new tip. Small diff (~2 lines + real test); resets pin and UAT evidence chain.
- **(b) Explicit waiver on the pin**: record the dead binding as non-corruption robustness debt — the real unique constraint still hard-fails the insert; only the error surface degrades (raw 23505 vs redirect) on the rare cross-account race. Keeps `7f33a19f`; the caveat must ride the RC certificate.
- **(c) Silent certification**: NOT acceptable — certifies a known-live-defect pin, contradicting the fleet record and the CTO's own certifiability standard.

## Corroborated side-evidence

- Rob `c144f5c` "8/8 live" = the escrow-interest-concurrency suite passing on rebuilt 0247 schema — consistent with the dead binding (application-level dedup handles the exercised paths; the constraint catch is never reached). No contradiction; rob cites angel `aef1d16` as the authoritative dead-binding record.
- Rob's env incident corroborates the tip2 wipe: an external process rebuilt the canonical `lease_purchase_os` underfoot (schema_migrations at 0235, hash-mismatched). Fleet hygiene note stands: scratch DBs must use scratch names, never canonical.
- Alva's G2 residual (cross-module `max(sequence_number)+1` without account `FOR UPDATE` — settlements.ts reversal ~:1070 + legacy_security_escrow ~:1497) is corroborated by rob's Q4 audit class — separate adjudication input, post-freeze scope per routing.

## Posture

Binding-run corroboration active: will audit atlas's provisioning/UAT artifacts as they land at `7f33a19f`; rehearsal-grade evidence substitution flags remain armed. Escrow-fix wiring pin added to probe scope per directive — flagged as vacuous-class (see above).

## RESOLUTION ADDENDUM (2026-12-17 ~03:00 UTC) — flag adjudicated, doctrine chain verified consistent

CTO `pin-defect-ruling-and-repair-directive-2026-12-16.md` (00:00 UTC) accepted the convergent dead-binding verdict (viktor FAIL-LIVE + angel + alva + noe): **pin `7f33a19f` DECERTIFIED**, disposition = option (a) repair-not-waiver. Repair shape: migration 0248 `rename constraint <actual-auto-name> to posting_batches_source_unique` (idempotency-guarded, exact auto-name verified against fresh-provisioned DB — my catalog evidence `posting_batches_organization_id_legal_entity_id_source_type_key` already supplies it on same-lineage DB); existing catches become correct under the canonical name; **non-vacuous probe mandatory** — source-text pins explicitly rejected as evidence class for this fix (vacuity flag became doctrine). Atlas's in-flight `7f33a19f` run converts to final dress rehearsal (honest labeling, cannot certify); binding run executes once at the post-repair re-pin.

Downstream doctrine verified consistent: pluto's regression gate is state-dependent (pre-0248 dead-binding dependency vs post-0248 live-catalog + live-fired proof; the auto-generated name must NOT become the final contract — correct, since 0248 canonically renames); noe's integrated-validation probe matrix binds deterministic-collision live-fire + live-catalog identity. Fail-closed both directions (catch-without-rename and rename-without-catch both fail).

Verification queue updated: (1) arsen 0248 — verify rename guard + exact auto-name + no renumber/content edits; (2) viktor live probe — verify genuine concurrent duplicate-insert firing, not simulated; (3) fresh heavy green at repair tip — no coverage waivers; (4) re-pin properties when cut; (5) binding run at final pin.
