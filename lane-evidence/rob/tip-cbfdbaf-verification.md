# Tip verification — cbfdbaf (range c1ffe30..cbfdbaf)

Lane: rob (verification). Date: 2026-12-16. Worktree: _wt-3eb12f9 @ cbfdbaf.

## Verdict: CLEAN — Gate-C 0 violations, ready=true; export-governance runtime blocker CLOSED

Real machine surface: the export-governance runtime remediation arc — exactly the
fix shape I diagnosed at a0fab3d (governed SECURITY DEFINER, not system creds).

| Commit | Subject | Class |
|---|---|---|
| 411e31b | Remediate controlled-export rate counting onto governed definer function | migration 0237 + lib/audit.ts rewire |
| 7230d55 | Extend controlled-export regime to all attachment surfaces with wiring pins | 9 routes + wiring spec |
| — | lane-evidence: release-tester UAT-G04/G05, arsen CI-RED arc, noe clone-collision, angel GL.csv note, qa item-1 close | docs/evidence |

## Results

- **Gate-C scan**: 0 violations, byte_identical, ready=true, 365 files (+0237),
  331 registry, controls pass, payload `d2907ef5fb2b9ffb4d75646376b464d1d00bf2189d84ad2c936c56d6c77d441f`.
- **tsc**: PASS.
- **Specs**: 23/23 across changed files — export-governance-wiring (135 new lines),
  audit-evidence-read-inventory (5/5), request-system-credential-inventory.
  Two inventory tests needed >20s default timeout (full-repo enumeration on this
  host — env-wall-clock class, not a verdict; pass at 90s).

## Migration 0237 — reviewed + applied live on PG16

`controlled_export_rate_count_scoped(uuid,uuid,int)` SECURITY DEFINER:
- `set search_path = pg_catalog, public` pinned; `#variable_conflict use_column`
- actor class derived from `session_user` via runtime_actor_role_policy — unforgeable
- org pinned to `app.organization_id` transaction context; actor pinned to
  `app_current_user_id()`; window bounded (0 < m <= 1440)
- cardinality only — no rows/event content/chain material
- `revoke execute from public`; policy row: management=t, contractor=t,
  runtime=f, system=f, anonymous=f
- self-verifying DO blocks (prosecdef + owner + policy registration)

Live DB check: prosecdef=t, prokind=f, owner=lpos; policy lanes as designed;
`has_function_privilege('public',…)=f`. Applies clean — "runtime privileges
aligned for 4 actor roles". No prokind-class pg_proc writes.

## Call-site review (lib/audit.ts)

`countActorControlledExportEvents` now runs `withDbContext` on the actor's own
request-runtime credential → `select public.controlled_export_rate_count_scoped(...)`.
`systemDb` fully removed from the enforcement read — the request server no longer
needs DATABASE_URL_SYSTEM for rate counting. **Closes CI run 49708252453's 17 E2E
failures by construction.** systemDb remains only in the auditLog fallback path
(line ~92), which is the approved usage.

## Route wiring review (7230d55)

9 export surfaces pinned: document download, legal package-zip, redline, docx,
pdf, portal performance-report, reports csv/pdf/xlsx. Pattern verified on
document-download + performance.csv:
- enforce → record evidence → serve; rejection returns before bytes leave
- document route reuses integrity-verified sha256 as artifact fingerprint
- purpose derived from query param with per-lane default; grain record vs
  organization matches export shape

## NEW FINDING — migrate.ts hash immutability is EOL-sensitive

`scripts/migrate.ts` hashes `readFileSync(...,'utf8')` raw bytes (lines ~129,
150, 187) with no `\r\n` normalization. Canonical blobs are LF; Windows
checkouts materialize CRLF → different SHA-256 → "recorded as applied with a
different SHA-256 hash" even for canonically identical content.

Hit live: my DB recorded 0027 as `9407a725` (LF — file was LF at rebuild);
the CRLF checkout hashes `c0426610` → governance refused migrate. Any editor
that flips EOL on one migration file permanently bricks `db:migrate` for
every host holding the other EOL's records. Fix: normalize `\r\n`→`\n`
(and BOM-strip — same class as the mid-file BOM finding) before hashing.

Workaround applied for verification: stripped CRs from worktree 0027 → hash
matches LF record → 0237 applied.

## Open ledger

1. Q3 export-allowlist regex gap (lib/, app/, scripts/, db/, migrations/, .env.*).
2. 0027 prokind defect — fix still pending upstream.
3. ~~export-governance runtime blocker~~ — CLOSED this tip (411e31b + 0237).
4. scrub-scan perf (>14min on committed giant artifacts).
5. env-wall-clock spec margins (this tip: audit-evidence enumeration ~60s vs 20s default).
6. NEW: migrate.ts EOL-sensitive hashing.
