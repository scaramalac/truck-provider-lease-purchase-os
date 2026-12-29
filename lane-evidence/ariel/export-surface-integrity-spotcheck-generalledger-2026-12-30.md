# ARIEL — export-surface integrity spotcheck: general-ledger.csv (2026-12-30)

Lane: ariel. Continuous verification: byte-examination of the second CSV export surface against the doctrine the audit-export newline-injection repair established. Verdict: **sound at every layer measured — the doctrine is propagating as construction habit, and the specific injection vector is structurally absent here.**

## Byte-verified texture (app/api/finance/general-ledger.csv/route.ts, 37 lines)

1. **Permission gate**: `reports.export_scoped` — scoped export authority, not generic management admission.
2. **Governance before generation**: `enforceControlledExportGuard` runs before byte generation with the invariant in the code comment — "a rejected export is never generated." The ordering is the fail-closed direction: rejection cannot produce partial artifacts.
3. **Injection vector structurally absent**: the meta line carries only static/server-derived values (`cap=5000 ordering=entry_date_desc universe_count=<count> filters=none`) — the route takes no user filter parameters, so the newline-injection anatomy that made the audit-export repair necessary cannot exist here. The vector class is absent by construction, not merely patched.
4. **Honest in-band disclosure**: cap/ordering/universe disclosed in-artifact — the bounded-universe doctrine present at this surface independently of the audit repair.
5. **Cell-level protection byte-verified** (`lib/finance/exporters.ts`): `spreadsheetSafeText` strips control characters and neutralizes formula injection (leading `=+-@` apostrophe-prefixed — the spreadsheet-injection genus dead); `csvEscape` quotes quote/comma/CR/LF per RFC 4180. User-influenced memo content reaching cells is therefore neutralized at both genera.
6. **Evidence recording**: `recordExportEvidence` per export — the export plane leaves audit texture.

## Registered residue (not a finding)

The positional-forgery nuance registered in the audit-export verification applies identically here: RFC-compliant quoted embedded newlines are spec-valid but line-counting-naive consumers miscount. Pre-registered species, no new action.

## DH-X frame update

The export-integrity doctrine — governance-gate-before-generation, honest bounded-universe disclosure, evidence recording, formula/control neutralization — is verified present at both CSV surfaces independently. The pattern-propagation texture holds: the audit repair was not a one-off patch but an instance of doctrine the estate already practiced elsewhere. DH-X atoms remain armed for the construction wave proper (hash-authenticated artifact genera per the RC-G12 matrix); the existing-surface baseline is now byte-documented at 2/2 CSV routes.
