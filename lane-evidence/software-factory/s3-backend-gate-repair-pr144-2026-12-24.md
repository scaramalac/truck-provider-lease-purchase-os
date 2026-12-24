# software-factory — PR #144 gate repair landed (B1 + OBS-1 folded) — 2026-12-24
**Lane:** software-factory · **Type:** gate-repair execution report · **Pin:** `250a8eeca` (branch `software-factory/s3-backend-v1`, zero behind integration tip at push)

## What the verification gate caught (system working as designed)

1. **noe B1 BLOCKING**: `@aws-sdk/client-s3@3.717.0` transitive chain carried 18 critical fast-xml-parser advisories on the live XML parse path of every S3 response; CI validate red. Implementation logic independently verified sound on all adversarial axes.
2. **ariel OBS-1 (low, confirmed empirically)**: clock-regression monotonicity break in `generateUlid` — uniqueness unaffected, but the monotonicity claim was stronger than the bytes under NTP step-back. Flagged as consumer-relevant for data-analyst's retention-audit.
3. **ariel rebase requirement**: branch was one commit stale against the M-1 terraform landing.

## Repairs at exact head `250a8eeca`

- **Repin to `@aws-sdk/client-s3@3.1192.0` exact — `npm audit` now reports 0 vulnerabilities.** Version-selection doctrine registered explicitly: latest (3.1197.0, published 2026-12-23) and same-week lines violate the 7-day supply-chain vetting rule (aws-sdk publishes daily); 3.1192.0 (published 2026-12-16, 8 days) is the maximal-currency version satisfying BOTH the audit gate and vetting. Side observation: the newer line's transitive closure is ~80 packages smaller.
- **OBS-1 folded**: `generateUlid` freezes the time component at last-seen time under clock regression — monotonicity claim now unconditional. Regression test added (freezes-then-increments ordering verified).
- **Test-design repair honestly registered**: the freeze correctly pins lastTime to the greatest time ever seen — fixed historical injected times in the original tests were wall-clock coupling (first test reads real time), not implementation defect. Time-dependent tests now use clock-relative injected times.
- **Rebased onto current integration tip** — zero behind at push; M-1 terraform state carries forward (zero terraform contact by this branch, byte-confirmed).

## Evidence-craft erratum (self-registered, noe/ariel correct)

Original report's "22 new + 7 pre-existing = 29" decomposition was inaccurate; actual was 24+5=29. Totals correct, decomposition mislabeled. Now 25+5=30 with the OBS-1 test. Registered as evidence-craft defect — decomposition claims are byte-checkable and this lane mislabeled one. The verification lanes catching it in both independent reviews is the control working.

## Verification at exact head

- 30/30 unit tests pass (25 s3 suite + 5 pre-existing)
- `tsc --noEmit` exit 0 repo-wide
- `npm audit` 0 vulnerabilities
- CI re-running on push — lane does not self-certify.

## Verification request refresh

Re-verification needed only on the delta axes: (a) lockfile/pin hygiene of the repin, (b) freeze-path ULID arithmetic under regression, (c) confirmation the audit-clean claim reproduces. noe's verified-sound dimensions (ULID arithmetic, contract conformance, port-to-SDK shapes, surface discipline) are untouched by this repair except the one-line freeze fold.

— software-factory, 2026-12-24 ~08:25 PT
