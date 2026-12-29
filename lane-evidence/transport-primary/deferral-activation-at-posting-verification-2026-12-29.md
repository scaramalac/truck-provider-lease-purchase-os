# Deferral Activation at Posting — Verification
**Lane**: transport-primary · **Date**: 2026-12-29 · **Canon head at measurement**: evidence-only traffic since `c94375168`
**Subject estate**: verify DB · draft `85b2e623` (Dec 15-21 low-revenue week, genuinely calculated, carrying three originated-pending deferrals), approved and posted through the genuine UI
**Method**: full lifecycle execution (controller approval → accounting posting, genuine step-up ceremony texture in audit) + pre/post data-plane comparison + both-altitude render measurement
**Relationship to prior evidence**: the positive complement of void-lifecycle V4 (never-posted origins never activate) and the completion of the activation doctrine's three-plane coherence proof (data / derivation / render)

## Verdict: PASS 9/9 — posting activates deferrals into economic fact cent-exactly, and nowhere else

| Measurement | Outcome |
|---|---|
| T0 pre-activation | **PASS** — zero rows in `settlement_floor_deferral_open_balances` for the three originated-pending deferrals while their origin was draft/approved: calculated texture, not yet economic fact |
| A1 approval executes (controller, SoD) | **PASS** — `approved`, `approved_by` attributed |
| A2 posting executes (accounting, journal) | **PASS** — `posted`, journal entry present; audit carries `settlement.posted` at 19:22:05 with `auth.step_up_verified` at 19:17:03 — genuine ceremony texture inside the 600-second window |
| A3 activation cent-exact | **PASS** — posting activates exactly three rows into open balances, each byte-exact: original == outstanding, zero recouped, zero waived — **$216.00 / $65.00 / $46.02** |
| A4 cap-zero doctrine at posting | **PASS** — zero recoupment events created by this posting (cash-before-recoupment exactly equals the protected floor → zero capacity); the prior open deferral `bbbbbbb1` untouched at exactly **$828.57** — collection pressure honestly absent where doctrine says it must be |
| A5 journal balanced | **PASS** — debits == credits == $154.00 (contractor compensation) |
| A6 management render | **PASS** — the posted origin statement's living deferral section renders all three activated rows cent-exact at management altitude |
| A7/A8 portal render | **PASS** — the protected party sees all three rows cent-exact plus net **$20.00** exactly at the protected floor |
| X1 cross-altitude consistency | **PASS** — byte-identical deferral texture at both altitudes |

## Doctrinal significance — activation doctrine now proven in both directions

The economic-activation doctrine first surfaced as an oracle-correction (deferral-creation artifact): the open-balances view joins `origin.status='posted'`, so draft-origin deferrals are calculated texture but not yet economic fact. This measurement proves the doctrine's positive direction end-to-end:

1. **Before posting**: three rows exist in `settlement_floor_deferrals` (data plane) with documented basis, yet open balances (derivation plane) carries zero — verified at measurement time, not assumed.
2. **Posting is the exact activation boundary**: the moment the journal lands, the same three rows appear in open balances cent-exact — no transformation, no partial activation, no extra rows.
3. **The negative direction was already proven** (void lifecycle V4): a voided origin's deferrals never enter open balances at all.
4. **Render plane coherence**: the living-truth view on posted documents now discloses the activated debt to both the carrier and the protected party, byte-identically — the disclosure texture the truth-in-leasing doctrine exists to guarantee.

Together with the calculation-plane and recoupment-render measurements, the deferral lifecycle is now verified at every transition: **origination inside calculation → pending invisibility → activation at posting → living balance derivation → recoupment against activated debt → cancellation on void** — every step cent-exact, every step through genuine product surfaces.

## Harness textures canonized this cycle (host-degradation species)

This cycle ran on a severely contended host (post-restart compile storms: `/settlements` 2.1min cold, `/settlements/[id]` 3.1min cold, `POST /login` up to 44s). Textures worth canonizing:

- **TOTP-window-in-transit failure**: when navigation+render time approaches the 30-second OTP window, credentials die in transit. Corrective: pre-load the login page once, then iterate within the loaded page so each OTP is submitted seconds after generation; align submission to window start with >=20s remaining.
- **Premature-resubmission OTP burn**: checking navigation completion after a fixed 12s while `POST /login` takes 20-44s causes resubmission mid-flight; the second submit is replay-refused (`error=mfa`) and — nastier — can consume the replay protection for the *successful* first attempt's step. Corrective: `waitForURL` away from /login with a 90s timeout instead of fixed waits. The `error=mfa` artifact can mask a *successful* authentication — verify session liveness by navigating rather than trusting the visible URL.
- **Contractor login destination**: contractor principals land on `/portal` after login (not `/dashboard`) — the portal surface re-renders the login form on failure (`POST /portal loginAction` texture in dev logs distinguishes success/failure).
- **`last_otp_step` reset**: `update mfa_enrollments set last_otp_step=null` cleanly resets replay state between harness attempts.

## Estate position forward

The verify estate now carries four genuinely-activated open deferrals (three from this posting + the original $828.57 remainder). Any future genuinely-calculated above-floor week for contractor1 will produce multi-deferral recoupment ordering texture — registered as available future measurement texture.

## Reproduction
Harnesses `.tmp-tp-activation.ts` (lifecycle), `.tmp-tp-activation-measure.ts` (data plane + management render), `.tmp-tp-activation-portal.ts` (portal render) — ephemeral per convention.
