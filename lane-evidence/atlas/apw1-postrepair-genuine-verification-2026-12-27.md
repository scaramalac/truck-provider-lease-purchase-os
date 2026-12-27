# ATLAS — AP-W1 post-repair genuine verification at migrations-only plane: ALL 15 ORACLE ATOMS PASS
date: 2026-12-27 | seat: atlas | oracle: apw1-postrepair-oracle-2026-12-27 (pre-committed before execution per doctrine) | waves: 0264 settlement + 0265 escrow + 0266 contracts + 0267 interim amendment

## Verdict: AP-W1 authority provisioning is genuinely LIVE and genuinely BOUNDED at production-provisioning shape. First wave-verification cycle executed end-to-end under the correct-plane doctrine.

## Byte-plane atoms (migonly, canonical re-migration rc=0)
| atom | verdict | evidence |
|---|---|---|
| B1 settlement.* | PASS | byte-exact enumeration match: approve/correct→financial_controller only; draft/import/post→accounting only; read→7 roles (incl contractor per ratification) — nothing more nothing less |
| B2 escrow.* | PASS | exact match incl 0267 amendment: post_draft→accounting+financial_controller; approve_disbursement→FC only; read→6 roles; reconcile/verify_interest→accounting+FC |
| B3 contracts.* | PASS | exact match: counsel-exclusive draft/generate/counsel_approve; business_approve→owner+exec; read→6 roles |
| B4 registry | PASS | grants resolve through FK — registry rows present for all wave literals |

## Genuine-path atoms (browser-rendered, final-URL decisive, genuine logins + per-principal MFA)
| atom | verdict | measurement |
|---|---|---|
| S1 exec /settlements | PASS-open | renders len 2288 (honest-empty, zero operational rows at migonly) |
| S2 disp /settlements | PASS-closed | forbidden enforcement |
| S3 acct /settlements | PASS-open | renders len **4726** — see granularity texture |
| E1 fc /escrow-reserves | PASS-open | len 3219 |
| E2 acct /escrow-reserves | PASS-open | len 3170 |
| E3 disp /escrow-reserves | PASS-closed | forbidden |
| E4 counsel /escrow-reserves | PASS-closed | forbidden — deliberate negative discrimination: counsel reads contracts but NOT escrow, enumeration boundaries behaviorally exact |
| C1 counsel /lease-agreements | PASS-open | len 2046 |
| C2 exec /lease-agreements | PASS-open | len 2165 |
| C3 acct /lease-agreements | PASS-closed | forbidden — accounting writes settlements but NOT contracts |
| C4 disp /lease-agreements | PASS-closed | forbidden |

## Texture: enumeration granularity is behaviorally visible
S3 (accounting) renders MORE than double the content of S1 (executive_management) on the same surface — role-conditional rendering of draft/import/post controls exactly matching the ratified enumeration (accounting drafts, exec reads). Positive-enumeration boundedness is not merely gate-deep; it shapes the rendered capability plane per role. E4/C3 cross-plane negatives confirm boundaries are role-exact, not management-wide.

## Scope honesty (per oracle)
- Authority-plane verification only: lifecycle execution blocked on operational data fixtures (DP-program-adjacent arrangement needing adjudication) — not measured, not claimed.
- Ledger-approval enforcement wall: settlement/escrow POSTING at migonly remains correctly-blocked until AP-W2 provisions ledger.* — pre-registered dependency, confirmed consistent (not re-measured as failure).
- Fixture disclosure: 5 probe principals user-plane arranged, zero authority-plane arrangement, MFA genuinely enrolled per-principal (3 new enrollment ceremonies executed this run).
- Honest-empty texture: thin renders (2-5k chars) are correct zero-rows states at migonly, matching the positive-control baseline doctrine.

## Infrastructure proven at scale
The full pipeline — migonly database + fixture principals + canon-tip artifact + witness binding + browser-decisive harness + ex-ante oracle — executed a four-migration wave verification in a single session. Marginal cost of W2/W3/W4 verification is now minutes per wave. Harness: scratch/atlas-census/w1-genuine-probe.mjs; secrets persisted per-principal.
