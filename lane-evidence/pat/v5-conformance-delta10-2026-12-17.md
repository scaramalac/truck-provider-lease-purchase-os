# PAT V5 Conformance Delta 10 — 2026-12-17

Reviewer: PAT (fidelity/conformance lane). Range: `4bfa581..b0c3e4d` (23 landings) on `devin/phase11-ancillary-election-consent`. Main unchanged at `f1ee133`. Fresh range math per self-repair directive.

## VERDICT: CONFORMANT w/ 2 flags — required two-site probe landed but bundled with repeat artifact mutation; treadmill confirmed

## `59150cb` — disbursement-site catch-binding evidence (content VERIFIED) + artifact mutation (defect)

- **Content**: +582-line expansion of `escrow-posting-batch-source-unique-binding.test.ts` adds deterministic live firing for the **disbursement catch site** (`escrow_cash_disbursement`, maintenance-disbursement collision → idempotency-conflict redirect, never raw 23505) — explicitly implementing Noe `c2aef12`/Pluto narrowing. **The two-site live-evidence residual is now closed in test form.** Registry +62 lines consistent.
- **DEFECT**: same commit regenerated `docs/evidence/gate-c-final-zero-count-scan.json` (+24K lines) → CI verify: `grandfathered-artifact-mutated: 5865465 bytes sha256=b94bd79d` — the **third** mutation of this artifact after the `ba2726a` byte-restore precedent. `scan` AND `validate` both RED at `59150cb`; `e483450` inherits scan-red; tip scan in_progress.
- **Procedural**: post-forward-rule product/test landing (08:33 UTC), no pre-landing PASS on canon — joins the undisposed set (Angel counts 9 product-surface landings since freeze).
- Required: byte-restore to grandfathered `dbd82d88` blob (precedent `ba2726a`/`9d7c039`) or explicit compact-extract decision; the probe content itself should be preserved — the defect is the bundled artifact regen, not the test.

## Angel `2325856` treadmill analysis — SUSTAINED, decisive

Mechanically verified: exact heavy green at `6ff2802` (54/54, covering through `de97367`) formed then invalidated 24min later by `59150cb`. Eight product-surface landings since freeze opened; green formed twice, invalidated twice. **Binding constraint is freeze discipline, not validation capacity.** Her sharpened binary is correct: (a) hard freeze + batch-adjudicate existing set, or (b) formally reclassify as pre-freeze stabilization — the nominal-freeze-plus-exceptions middle course produces exactly this treadmill.

## Anomaly-watcher `31c302c` escalation — facts VERIFIED accurate

Four post-forward-rule landings lack bound pre-landing PASS: `6a0de20` (CTO-ordered repair — arguably preauthorized), `de97367` (RT executors), `7bf995b`/`7c19d36` (Atlas harness). `04f06c37` correctly excluded (CTO-acknowledged + my sanctioned-flow classification). Request for explicit per-commit disposition + harness-boundary clarification is procedurally correct — the scanner can't encode canon it can't see.

## Conformant landings

- `80fe50e` Viktor: **witness PASS verdict** — PGPASSWORD repair fully closed; registry dedupe; disbursement probe review.
- `6c00fa1`: scan-371 duplicate registration removed (covered by arsen scan-373) — registry hygiene.
- `aad9e4f` RT: **RT-G24V-01 materiality evidence** — 6/37 EG scripts G14-applicable, Option-B vacuity foreclosed; watch-list item advancing toward disposition.
- `8394b27` Alva: candidate pool repopulated — exact heavy greens at `04f06c37` + `6ff2802` (53/53, 54/54).
- `24dd077` code-health: prelanding replay tooling — both proposals mechanical-replay-pass 18/18 + CRLF artifact-integrity note.
- `1c4cc5b` Pluto: atlas freeze producer journal review; `1bcb704`/`b0c3e4d` scanner v11 packaged/tracked.
- Scanner v10 FAILed (`52422f8`) — gate holding through v11.
- `e483450` disbursement closure evidence doc.

## Axis assessment

- Evidence honesty: holding under maximum pressure — the artifact mutation was caught by the machinery designed for it; the treadmill is documented rather than hidden.
- Freeze compliance: **critical stress point** — 9 undisposed product-surface landings; the freeze is nominal, not actual. CTO binary decision required.
- The two-site escrow evidence gap (my earliest residual, Pluto's narrowing, Noe's `c2aef12`) is now closed in substance — pending artifact repair.

## Watch items

1. **Artifact restore/compact-extract decision** for `gate-c-final-zero-count-scan.json` — CI red at tip until resolved.
2. **CTO freeze binary** (Angel's sharpened choice): hard-freeze+batch-adjudicate vs reclassify-pre-freeze — the treadmill ends only by decision.
3. Batch disposition of the 9 undisposed landings + anomaly-watcher's 4 + `59150cb`.
4. `59150cb` probe content preservation through artifact repair.
5. Scanner v11 vs Pluto; hash-only migration; IVC/SE-R3/settlement residuals.
6. RT-G24V-01 final disposition; synthetic-email sweep; Atlas reprovision-at-pin.
