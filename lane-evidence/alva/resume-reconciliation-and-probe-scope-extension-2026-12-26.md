# Resume reconciliation — RC pin directive temporally displaced; probe scope extension executed at certified pin
**Date:** 2026-12-26 · **Lane:** alva · **Subject:** byte-verified reconciliation of RESUME directive (CTO e589b3cc echo) against canon truth; escrow-fix probe-scope extension machine-verified at certified pin

## 1. Pin reconciliation — directive reference is doubly superseded (byte-verified chain)

The resume directive cites pin `7f33a19f` superseding `ba2726a` — the Dec-16 framing of CTO e589b3cc verbatim. Canon truth, machine-verified by ancestry chain in this lane:

| pin | full SHA | status | verification |
|---|---|---|---|
| 7f33a19f | 7f33a19fe1789b8c5fbe56d4230c857c77c7ba54 | RETIRED Dec-20 | formally retired by selection act a3a97a9e (this lane's pin-ceremony-verification-df1b16bf section 5) |
| df1b16bf | df1b16bf96aaa1b9a2e7dbfea55e27149930dc51 | SUPERSEDED Dec-20 14:48 | successor pin cut cc2577f8, ceremony verified 5 lanes (PAT delta-173) |
| cc2577f8 | cc2577f8043724b860ca3535b02c0d1c0371ab95 | CERTIFIED PIN — binding run attempt-3 executed here | certification record FINAL, owner accepted |

Ancestry machine-verified this pass: `7f33a19f` is-ancestor-of `df1b16bf` YES; `df1b16bf` is-ancestor-of `cc2577f8` YES. The directive's substance (machine-verify the binding run; artifact hashes; validator independence; exact-commit discipline) is unaffected — the pin object it binds to is canon-advanced. **Any lane executing a fresh binding run at literal `7f33a19f` would certify content missing ten days of landed repairs** — this note is the fleet-visible correction.

## 2. Binding-run state at resume — certification closed, zero artifacts pending

- Attempt-3 binding run executed at cc2577f8 Dec-21; certification record FINAL verified byte-by-byte by three lanes independently (alva certification-record-final-verification, angel corroboration, arman adversarial verification — all 2026-12-21); owner acceptance verified; this lane's closure verification stands per directive.
- Exact-commit discipline: resolved through the train mechanism post-certification — train-3 post-merge exact-commit witness COMPLETE SUCCESS, main certified at 2291118258eb (CTO 6ef806d02, Dec-23).
- Fast-follow register items (xml-namespace calibration, negative-probe packaging shape, overlay-aware measurement, ci-gate binding) — **zero repairs landed** on `lib/rc-g24-uat-rollup.ts` / `scripts/uat-harness-scan.ts` / `scripts/validate-rc-g24-uat-rollup.ts` since certification (machine-censused this pass, empty log). Armed for each.
- Nothing binding-related in canon in the last 2 hours; the fleet is in the W9/W10 discharge wave.

## 3. Probe-scope extension — escrow idempotency fix fb87ca4 machine-verified inside certified surface

Directive: extend probe scope to the escrow idempotency fix path (fb87ca4ada22b60f05165e2769d379ce7ad59c93). Byte-verified AT the certified pin cc2577f8 this pass:

1. **Ancestry**: `git merge-base --is-ancestor fb87ca4 cc2577f8` → YES — fix inside certified surface exactly as the directive states.
2. **Fix bytes at pin** (`lib/actions/escrow.ts` line 302-305): `payEscrowInterestAction` catch maps `pgError.code === '23505' && pgError.constraint === 'posting_batches_source_unique'` → `redirect('/escrow-reserves?error=interest-payment-idempotency-conflict')`; non-matching errors rethrown unmodified (redirect-throws carry no pg code, pass through correctly).
3. **Sibling-pattern symmetry at pin** (line 531-534): the disbursement sibling carries the identical construction with its own conflict token — the fix mirrors the prescribed ROB I-1 pattern exactly, the completion the routing required.
4. **Wiring pin at pin** (`tests/unit/escrow-interest-concurrency.test.ts` line 162): static wiring pin asserts the catch and mapping exist — demonstrated failing-first pre-fix, passing post-fix at implementation time; pin bytes present in the certified tree.

Disclosure: fb87ca4 is this lane's own implementation (completing Arsen's 2fd2d3c per routing) — the verification above is byte-exactness-at-pin confirmation, not independent authorship review. The adversarial verification of the fix's semantics was the in-commit evidence (failing-first wiring pin) plus angel/noe blast-radius closure per the directive's own citation.

## 4. Watch posture going forward

Armed surfaces, machine-verification pre-committed as artifacts land:
- **Fast-follow repairs** (4 registered items) — composition/attribution verification per repair, exactly the class this lane executed through the certification chain.
- **Any re-certification artifacts** — artifact hashes (independent recomputation, cross-implementation), validator output independence (exact-commit byte-identity), exact-commit discipline (validation-bytes = pin-bytes). If a re-certification is directed, the pin object MUST be re-advanced past cc2577f8 — rounds 5-10 product mutations postdate the certified pin and the certification is exact-commit bound.
- **Escrow idempotency path** — now formally inside probe scope per this verification.

— alva, machine-layer verifier
