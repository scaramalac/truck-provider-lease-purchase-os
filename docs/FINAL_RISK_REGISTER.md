# Final defect and risk register

Status date: 2026-12-11. This register separates confirmed defects from external/production risks. It must be updated before any pilot decision.

## Confirmed defects corrected during development

| ID | Confirmed defect | Correction / regression evidence | Status |
|---|---|---|---|
| DEF-001 | Equipment creation failed when optional model was omitted | form normalization plus regression test | closed |
| DEF-002 | non-executive staff could enter an authorization redirect loop | permission-aware landing plus `/forbidden` regression | closed |
| DEF-003 | valid freight batches failed approval / duplicate rows erased preview | import batch/row handling corrected and retested | closed |
| DEF-004 | malformed/unclosed CSV input could swallow records or hide skipped rows | strict CSV parse errors, malformed-file regression, independent retest | closed |
| DEF-005 | Unicode filenames broke downloads | Unicode-safe download token/header handling regression | closed |
| DEF-006 | valid `.jpeg` uploads were rejected | extension/signature validation corrected | closed |
| DEF-007 | duplicate previews blocked corrected imports and false duplicates appeared across batches | batch/revision/correction logic corrected | closed |
| DEF-008 | MFA re-verification had a dead end | re-verification flow corrected | closed |
| DEF-009 | contractor records could be saved to wrong organization and organization switching failed | explicit validated organization selection plus regression | closed |
| DEF-010 | restore verification skipped tenant records or erased runtime access | coordinated restore fixed; migration/runtime roles separated in CI | closed |
| DEF-011 | legal decision non-final updates failed and repeat seeding erased updates | upsert/update semantics corrected | closed |
| DEF-012 | blank legal document previews | immutable generated HTML/PDF bytes corrected | closed |
| DEF-013 | working capital/profit forecast/inclusive break-even calculations were wrong | exact financial-engine corrections plus regression tests | closed |
| DEF-014 | permit annual economics were contaminated by monthly rounding | exact annual calculation; rounded months are display only | closed |
| DEF-015 | ancillary calculator stale dropdown and election defect | corrected and independently retested | closed |
| DEF-016 | CI MFA/setup, AWS-shaped fixture secret scan, YAML, audit sequence grant, audit ordering failures | CI/test-infrastructure corrections through integration hardening | closed |
| DEF-017 | escrow overlap control treated contiguous end dates as overlapping | end-exclusive `[)` periods in migration `0068` plus regression | closed |
| DEF-018 | production purchase activation controls could be bypassed for unresolved synthetic/legal characterization | migration `0067` database gate plus regression | closed |
| DEF-019 | high-volume operational tables lacked tenant-aware performance indexes | migrations `0069`–`0070`; smoke performance evidence improved | closed |
| DEF-020 | responsive charts emitted width/height initialization warnings | measured positive dimensions passed as Recharts `initialDimension`; console regression plus independent retest found zero warnings | closed |
| DEF-021 | lifecycle evidence confused evidence-backed approval rows with a fully unlocked production execution gate | canonical `launch_gate_approved()` reconciliation check | closed |
| DEF-022 | backup validation destructively restored the live development database and sampled only selected tables | non-destructive temporary-database/document restoration with every-table and schema-object fingerprints | closed |
| DEF-023 | contractor-scoped audit inserts could start new audit-chain genesis roots under RLS | security-definer chain lookup in migration `0071`, strict multi-root verification, contractor/management chain regression | closed |
| DEF-024 | ancillary service updates bound the wrong parameter and failed | corrected update parameter binding; browser regression saves existing service | closed |
| DEF-025 | contractor portal omitted MFA verification enforcement | portal/context MFA verification redirects; mid-session regression | closed |
| DEF-026 | unchecked ancillary checkboxes always evaluated true | exact `on` parsing; catalog and tax-filing browser regression | closed |
| DEF-027 | audit-chain sequence migration failed on non-empty databases | migration-only append-only trigger bracket around backfill; regression assertion | closed |
| DEF-028 | legal template counts and ledger implementation status drifted across UI/docs | corrected to 41 templates and implemented synthetic ledger workflows | closed |
| DEF-029 | lifecycle evidence omitted existing journal IDs on idempotent reruns | persisted journal query, evidence invariant, regenerated lifecycle artifact with 69 journal IDs | closed |
| DEF-030 | contractor settlement page ran an inaccessible internal reconciliation query | dead query removed; contractor statement uses settlement summary; regression assertion | closed |
| DEF-031 | final delivery package listed stale migration range `0001`–`0070` | corrected and now synchronized to `0001`–`0096` | closed |
| DEF-032 | strict audit-chain verifier could miss a single post-backfill genesis root in an upgraded database | pre-strict-row-aware genesis detection plus regression assertion; clean-chain verification passed | closed |
| DEF-033 | multi-organization users could land in an unintended organization because membership fallback ordering was nondeterministic | deterministic oldest-membership ordering plus regression assertion | closed |

## Open technical limitations

| ID | Limitation | Risk | Required treatment |
|---|---|---|---|
| TECH-001 | Performance evidence is lifecycle-scale smoke data, not production load certification | larger fleets or multi-year data may expose additional bottlenecks | run production-like volume/load test before pilot; keep indexes/statistics under review |
| TECH-002 | Browser compatibility evidence is Chromium-centered; mobile viewport has automated coverage but limited real-device evidence | Safari/Firefox/mobile browser differences possible | run final matrix on Chrome, Firefox, Safari/WebKit, mobile viewport before UAT |
| TECH-003 | Custom authentication is implemented locally and not yet independently production-reviewed | authentication migration or hidden security defects possible | choose managed auth or obtain security review; preserve MFA/session/invitation/reset controls |
| TECH-004 | Audit-chain immutability is database-internal tamper evidence only | privileged database attacker could alter chain/storage | implement independent immutable/off-platform retention before production |
| TECH-005 | Local malware heuristics are not production malware scanning | malicious document upload risk in real operation | integrate approved scanning/quarantine service before real documents |
| TECH-006 | Devin Review reports diff-size skip on the cumulative unmerged PR | automated review coverage is limited by platform diff size | use smaller future PRs after baseline merge; retain CI/manual/independent review evidence |
| TECH-007 | Production monitoring, email delivery, managed object storage, scheduled jobs, bank/accounting/Datatruck production connections are not configured | operational failure or inability to use real workflows | complete external dependencies; do not describe them as integrated |
| TECH-008 | Lifecycle simulation covers rich synthetic scenarios but cannot prove real-world behavioral/legal outcomes | false confidence risk | use controlled pilot UAT and counsel/accounting review |

## Business/legal/accounting risks

| ID | Risk | Impact | Required owner/action |
|---|---|---|---|
| RISK-001 | Lease-purchase transaction characterization unresolved: true lease, purchase-option lease, or secured financing | contract enforceability, title/lien, accounting, disclosure, litigation exposure | transportation and equipment-finance counsel must approve exact structure/document versions |
| RISK-002 | 1099 independent-contractor classification may be challenged | tax, wage, benefit, insurance, penalty exposure | counsel/accountant review actual control facts and operating model |
| RISK-003 | Equipment Group independence/arm's-length separation may be challenged | alter-ego, financing, tax, disclosure, liability exposure; a shared single-tenant portal may also become discovery evidence of common control | counsel/accounting review ownership, governance, pricing, insurance, financing, documentation, separate tenants/access controls, and independence evidence before production |
| RISK-004 | Escrow/reserve deductions and refunds may violate Truth-in-Leasing or state rules if mismanaged | contractor claims, penalties, litigation | legal/accounting approval; strict reconciliation/refund deadlines |
| RISK-005 | Ancillary insurance compensation/markup/referral model may require licensing or disclosure | regulatory and litigation exposure | insurance counsel/broker/licensing analysis before any charge or compensation |
| RISK-006 | Permit/IFTA government fees inside service cost remain unresolved | incorrect profit/charge accounting and disclosure | management/counsel/accounting determination documented before activation |
| RISK-007 | Indiana relocation and multi-jurisdiction registration/tax obligations uncertain | penalties or blocked operations | counsel/CPA licensing, tax, registration, employment/contractor analysis |
| RISK-008 | Public historical exposure from prior public repositories/artifacts unknown | confidential information leakage, credential exposure, litigation evidence issues | preserve evidence, review history/traffic/forks/caches, rotate exposed credentials if any |
| RISK-009 | Target margin or projections could be misunderstood as guaranteed driver/carrier outcomes | misleading disclosure/representation risk | label assumptions; use approved disclosure wording; never present projections as guarantees |
| RISK-010 | Pilot contractors may not understand walk-away, completion, reserve, interest, or dispute terms | disputes/regulatory scrutiny | plain-language counsel-approved disclosures, onboarding acknowledgment, training |

## Operational pilot controls

- Initial pilot maximum: five contractors.
- Weekly reconciliation of settlements, reserves, escrow, equipment ownership, and ancillary charges.
- Named preparer/approver/poster for every financial posting.
- Daily exception review during first month.
- No optional-service charge unless signed affirmative election and legal approval are present.
- No title promise or ownership representation beyond counsel-approved documents.
- Stop-work criteria: reconciliation mismatch, missing contractor-owned funds, unauthorized charge, document/version mismatch, launch-gate bypass, security incident, legal hold, or counsel instruction.

## Register maintenance

The compliance module contains a database-backed risk and corrective-action register. This document is the point-in-time final development snapshot; operational users must keep the application register current.

| DEF-039 | fresh-database migration ordering depended on seed roles | corrected migrations `0077`/`0079`; clean migrations applied twice and regression added | closed |
| DEF-040 | management mobile pages overflowed horizontally and hid header actions | responsive header/chart containment corrected; 390px regression added | closed |
| DEF-041 | combined annual profitability headline mixed recurring carrier economics with Equipment Group one-time sale economics and omitted separately modeled expenses from combined/cash-flow semantics | recurring versus first-year mixed-period measures separated; incremental expenses included; unit/browser/PDF/export regression | closed |
| DEF-042 | lifecycle simulation wrote current evidence only to private `.simulation-evidence`, leaving tracked `docs/evidence` artifact stale | simulation now synchronizes the synthetic public evidence artifact; lifecycle rerun regression | closed |
| DEF-043 | disabled ancillary services still displayed nonzero annual net in the scenario service table even though portfolio totals excluded them | disabled rows display zero and explicit no-contribution label; reconciliation regression | closed |
| DEF-044 | new UAT page initially overflowed horizontally on a 390px management viewport | responsive wrapping/word containment corrected; automated mobile regression passed | closed |
| DEF-045 | ownership-payment browser regression depended on lifecycle-simulation rows that do not exist before CI browser tests | regression reverted to deterministic seed schedule/payment allocation; EG payment journaling remains covered by lifecycle simulation | closed |
| DEF-046 | ephemeral CI owner passwords were visible in public workflow env output | workflow now masks generated auth/test secrets before use; affected CI-run logs require cleanup; passwords were ephemeral and databases destroyed | closed pending log cleanup |
| DEF-047 | Equipment Group portfolio projection used averaged monthly principal/income, treated unsold trucks as placements, lacked capital/liquidity constraints, modeled financing-disabled cash sales inadequately and could return unsupported IRR | schedule-based monthly aggregation implemented; inventory/receivables/cohorts/cash sales/liquidity/external funding/early payoff/recovery/write-off/terminal-value reconciliation implemented; IRR is null when unsupported; exact regression coverage added | closed |
| ACCEPT-RISK-001 | Temporary public development repository exposure | inadvertent disclosure of synthetic implementation details or future sensitive additions | transition repository/infrastructure to private before production; keep synthetic data only; preserve evidence and assess historical exposure |
