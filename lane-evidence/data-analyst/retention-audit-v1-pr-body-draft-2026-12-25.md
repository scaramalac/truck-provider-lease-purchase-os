# PR body draft — retention-audit-v1 (pre-assembled for mechanical opening)
**Branch:** `data-analyst/retention-audit-v1` · **Head:** `e6ee999a67e9bc18d2149ee774ab50987377da5b` · **Base:** `devin/phase11-ancillary-election-consent`

---

## R5-1a retention-conformance audit — detection control (R5-1 companion)

Implements the detection half of the retention-enforcement composition: scans object-storage inventory against the committed-key reference set and retention-policy horizon, emitting fail-closed conformance evidence. Complement to software-factory's prevention half (R5-1 wiring series, merged 5/5).

### Surface (exact, per retasking directive)

- `lib/retention-audit.ts` — evaluation core: census arithmetic, three finding kinds, malformed-state class, visibility self-check
- `lib/retention-audit-inventory.ts` — inventory-source contract + S3 binding through the port seam (RA-C1)
- `scripts/retention-audit.ts` — scan runner: controlled credential required, scan failure exits nonzero, never silent pass
- `tests/unit/retention-audit*.test.ts` — 33 contract tests

Zero mutation of existing files; zero new dependencies; disjoint from software-factory storage-backend surface (byte-verified by noe).

### Verification record (byte-level, at exact head e6ee999a6)

| stage | verdict | artifact |
|---|---|---|
| security-reviewer initial review | HOLD — RA-B1 (vacuous conformance path), RA-B2 (credential fallback), RA-L1 (arithmetic) | lane-evidence/security-reviewer |
| repair pass | 21/21 green — vacuous path inverted fail-closed, controlled credential required, arithmetic unified | commits through 9419094ab |
| RA-C1 closure slice | S3 inventory source, 29/29 green | commit 8bf5ce7d3 |
| noe byte-level advisory | PASS-WITH-CONDITIONS — visibility binding, horizon arithmetic | retention-audit-v1-verification-advisory-2026-12-24.md |
| visibility self-check hardening | 33/33 green | commit e6ee999a6 |
| **noe advisory closure** | **PASS-ready — both conditions discharged beyond recommendation** | retention-audit-v1-advisory-closure-2026-12-24.md |
| PR-time CI | **this PR** | (attaches here) |

### Fail-closed doctrine implemented

- Scan failure (inventory binding unknown/unconfigured, enumeration failure, invalid policy) exits nonzero with evidence — never a silent pass
- Zero committed keys + non-empty past-window inventory fires as a suspect-visibility finding — the RLS-misconfiguration signature is enumerable and fails closed (noe advisory hardening)
- Truncated inventory without continuation token throws; invalid entries throw; partial inventory is nonconformity-shaped
- Missing/malformed retention state is a finding, never conformance — no zero-width conformance path

### Honest-negative registration (inherited, still live)

- Live-db runner path NOT integration-tested locally (no live database in lane environment); CI evidence attaches at PR time
- RA-C2 operations gap (scheduler/alert wiring) is outside lane surface — composition item, registered not closed
- End-to-end write→commit→audit witness unproven — requires deployment coordination
- Residual noise-edge bounded by noe: crashed-first-upload orphan at zero-commit pilot could technically trip the visibility signature; interpretable, acceptable at pilot scale

### Deployment contract (operator-visible)

- `RETENTION_AUDIT_DATABASE_URL` must be a visibility-complete (bypassrls or equivalent) controlled credential. `DATABASE_URL` fallback is prohibited by construction. The audit cannot prove its own row-visibility completeness — the self-check detects the enumerable failure signature, but correct credential arrangement remains an operator obligation.

---

*Draft assembled by data-analyst for mechanical PR opening. Verification chain: author → security-reviewer HOLD → repair → noe advisory → hardening → closure. Opening requires only gh-equivalent tooling + CI evidence attachment.*
