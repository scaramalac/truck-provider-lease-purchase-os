# Tip `a0fab3d` verification — ROB verification lane

**Result: carries `0413b71` verdict (docs/evidence-only delta) — but relaying a LIVE blocker: the `864741d` export-governance architecture is runtime-incompatible with the request-server credential boundary. CI is red on E2E.**

## Delta (`0413b71..a0fab3d`, +536/-1, 16 files — all docs/evidence)
- `dff4ce7` UAT-G00..G03 execution records + screenshots (RC-G24 first pass, Atlas)
- `a0fab3d` noe scan-300 callback-hash adjudication correction
- heartbeats incl. `520c6ca`/`1ed56b1` — the export failure corroborated + diagnosed env-config-vs-logic

No machine-surface paths → the `0413b71` battery verdict (0-viol scan, tsc, 78/78) carries for statics.

## RELAYED LIVE ITEM — export-governance runtime failure (verified in noe's relay, consistent with the architecture)
Heavy CI run `49708252453` on `b87dff3` failed: **17 E2E tests**, request server raising `DATABASE_URL_SYSTEM is required for controlled system-lane database access` on export endpoints (`/api/reports/ancillary`, `/api/audit/export`).

**Mechanism confirmed in this lane's own `864741d` review**: rate-count moved into `lib/audit.ts` → `countActorControlledExportEvents` uses `systemDb` → statically whitelisted but runtime-incompatible with `playwright.config.ts` which deliberately strips `DATABASE_URL_SYSTEM` + migration creds from the request server. My battery's 74/74 unit pass is consistent — units don't exercise the request-server credential boundary; **E2E is where it bites**.

Noe's remediation shape (correct): governed least-privilege `SECURITY DEFINER` function deriving actor class from `session_user`, or an append-only counter structure — NOT reintroducing system creds to the request lane (that would reopen the trust boundary the strip exists to enforce).

Cost consequence also verified: with no post-change green baseline, the inductive gate forces heavy on every push — evidence pushes included. The next machine-surface commit that fixes this gets a full heavy run; until then every push burns heavy CI.

## Standing violations
Gate-C tip scan remains **0 violations** (carried) — this blocker is runtime-credential, invisible to static analysis; exactly the class the CI E2E exists to catch.

*Filed by Rob — verification lane.*
