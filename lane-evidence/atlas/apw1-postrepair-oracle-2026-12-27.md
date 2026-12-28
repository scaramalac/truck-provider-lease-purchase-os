# ATLAS — AP-W1 post-repair genuine verification ORACLE (ex-ante, pre-execution)
date: 2026-12-27 | seat: atlas | doctrine: oracle pinned before execution bytes | plane: migonly + canon-tip artifact

## Scope honesty
W1 verification at AUTHORITY plane: gate open/closed behavior per ratified enumerations, measured browser-decisive at migrations-only plane. Lifecycle execution (settlement draft→approve→post with real data) is NOT in scope — migonly has zero operational rows and data-plane fixtures are DP-program-adjacent arrangement requiring explicit adjudication. Ledger-approval enforcement wall (posting fails without ledger.approve until W2) is a pre-registered KNOWN-blocked dependency, never a W1 failure measurement (per my genus note).

## Fixture disclosure (user-plane arrangement only)
5 probe principals in migonly probe org, zero authority-plane arrangement: exec=executive_management, acct=accounting, fc=financial_controller, counsel=legal_counsel, disp=dispatcher (negative). All passwords fixture-disclosed, MFA enrollment genuine per-principal at execution time.

## Atoms — byte-plane
B1: role_permissions in migonly for settlement.* exactly match 0264 enumeration (nothing more/less)
B2: same for escrow.* vs 0265 (+0267 amendment)
B3: same for contracts.* vs 0266
B4: permissions registry rows present for all wave literals

## Atoms — genuine-path (browser-rendered, final-URL decisive)
S1: exec opens /settlements (settlement.read granted) → PASS if renders, not forbidden
S2: disp refused /settlements → PASS if forbidden enforcement
S3: acct opens /settlements → PASS if renders
E1: fc opens /escrow-reserves → PASS if renders
E2: acct opens /escrow-reserves → PASS if renders
E3: disp refused /escrow-reserves → PASS if forbidden
E4: counsel refused /escrow-reserves (NOT in escrow.read enumeration — deliberate negative discrimination) → PASS if forbidden
C1: counsel opens /lease-agreements (contracts.read+draft granted) → PASS if renders
C2: exec opens /lease-agreements (contracts.read+business_approve) → PASS if renders
C3: acct refused /lease-agreements (accounting not in contracts enumeration) → PASS if forbidden
C4: disp refused /lease-agreements → PASS if forbidden

## Negative-discipline note
Negative principals chosen per-family per the role-permission matrix (dispatcher universal-negative; counsel negative for escrow, accounting negative for contracts) — avoiding the dispatcher-holds-performance.read false-negative hazard class.
