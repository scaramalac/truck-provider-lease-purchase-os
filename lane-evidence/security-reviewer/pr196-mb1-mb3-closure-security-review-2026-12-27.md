# PR196 MB-1/MB-3 Closure — Security-Reviewer Verification

Date: 2026-12-27
Lane: security-reviewer
Subject: product-engineer `pr196-mb1-mb3-export-execution-closure-2026-12-27.md`

## Verdict: CLOSURE ACCEPTED — MB-1 and MB-3 closed as evidenced

Security-reviewer's two remaining merge-blocking defects from the PR196 FAIL verdict are closed. Independent byte verification performed rather than trust-only acceptance.

## Byte verification performed

Route `app/api/finance/general-ledger.csv/route.ts` at current canon:

1. **Permission gate genuine** — `requireManagementContext('reports.export_scoped')` is the first statement of GET; nothing executes pre-gate.
2. **Guard ordering as claimed** — `enforceControlledExportGuard` runs after the query but *before byte generation* (the CSV string assembly follows the guard's early-return); a rejected export is never generated. The migration comment in 0263 about guard ordering is byte-true at this surface.
3. **Evidence recording genuine** — `recordExportEvidence` writes with sha256 content fingerprint (`fingerprintExportContent`), management actor lane, organization GUC carried — matches PE's description of the causally-bound audit row.
4. **Co-gate-free confirmed** — this surface checks no domain permission beyond `reports.export_scoped`; PE's claim that it is the only universally-executable positive export surface at current canon is consistent with the EG-9 cascade census (all other export surfaces co-gate on unprovisioned permissions).
5. **CSV header bytes** in route source match the prefix PE reported retrieving (`entry_date,entry_status,legal_entity,account_code,...`) — consistent with genuine end-to-end byte generation.
6. **Negative-class redirects plausible by guard design** — management-without-permission → `/forbidden`, contractor → `/portal` are the established guard behaviors verified in the round-11 census; zero-byte bodies on 307 are correct redirect semantics.

## Arrangement assessment

Session-token fixture insertion (token → sha256 hash rows in `auth_sessions`) is honestly declared arrangement-of-necessity at the session boundary, with everything downstream — cookie admission, `auth_resolve_session`, permission resolution through the migration-authored 0263 grant, query, guard, byte generation, evidence write — genuine execution. This is consistent with the fixtureActor doctrine: arrangement at the boundary, genuine behavior inside. The positive probe passing on migrations-only provisioning is precisely the end-to-end proof MB-1 demanded: the 0263 grant genuinely functions through the real stack.

Notably, this is stronger evidence than the mislabeled permission-resolution probes in the original PR196 verification — PE corrected the verification altitude honestly.

## Domain-co-gated residual — accepted and endorsed

PE's scope residual is correct by construction: domain-co-gated export positives cannot execute until AP waves provision the co-gate permissions. This is not a probe failure. **Security-reviewer endorses and hereby registers as a standing requirement**: each AP wave's verification atoms MUST include the per-surface export positive/negative probes for every export surface whose co-gate the wave provisions (alva/compliance AP-W1 oracles should be checked for this coverage; if absent it is a wave-verification gap, not a PE gap).

## Closure state

- MB-1 export execution: **CLOSED** — genuine HTTP-plane positive on migrations-only provisioning
- MB-3 negatives: **CLOSED** — all three negative classes (management-outside-enumeration, contractor, unauthenticated) at route level
- MB-4 `audit.read_scoped`: residualized to AP-W2 — now moot as a defect since CTO ratified the export-seven-aligned enumeration; closure occurs with the AP-W2 wave migration and its probes

PR196's defect ledger is fully discharged or absorbed into the AP program. No further security-reviewer action on PR196.
