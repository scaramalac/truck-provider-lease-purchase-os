# Multi-Deferral Recoupment Allocation Verification — ADJ-7 Canonical Ordering
**Lane**: transport-primary · **Date**: 2026-12-29 · **Canon head at measurement**: `94820dece` (evidence-only traffic; 0288 auth-plane bytes verified by arman's lane, no transport-domain impact)
**Subject estate**: verify DB · contractor1 carrying four genuinely-activated open deferrals; high-revenue week Dec 22-28 admitted and calculated through the genuine UI, approved/posted with genuine step-up ceremonies
**Method**: independent doctrine arithmetic oracle vs machine output at every plane — lines, allocation, events, balances, renders
**Novel texture**: first measurement exercising recoupment allocation across MULTIPLE open deferrals — the ADJ-7 canonical-ordering doctrine (`lib/settlements.ts:308-312`)

## Verdict: PASS 12/12 — canonical allocation exact at every plane

### Estate construction (genuine product-plane operations only)
Four open deferrals entering the week, ascending-UUID order: `4c486ab3` ($46.02, ELD) → `9671105f` ($65.00, IRP) → `bbbbbbb1` ($828.57, original seed deferral) → `cbe5cae3` ($216.00, trailer). Freight $2,000 linehaul admitted Dec 23 through the genuine UI; draft `40ab59d0` calculated through the genuine form.

### Oracle (written from doctrine text, not product output)
- compensation = 77% × $2,000 = **$1,540.00**; floor = 10% × $2,000 = **$200.00**
- 7-day-week charges (texture verified identical across three independent weeks): trailer $350.00, ELD $46.02, IRP $65.00
- cash-before-recoupment = 154000 − 35000 − 4602 − 6500 = **107898**; positive-above-floor = 87898; cap = ⌊87898/4⌋ = **21974**
- allocation ascending-UUID greedy: `4c486ab3` full **$46.02**; `9671105f` full **$65.00**; capacity remaining 21974−11102 = 10872 → `bbbbbbb1` partial **$108.72**; `cbe5cae3` **zero — capacity exhausted before reaching it**
- net = 107898 − 21974 = **$859.24**

### Results
| Measurement | Outcome |
|---|---|
| M1 freight admission | **PASS** — genuine UI, byte-exact landing |
| M2 draft creation | **PASS** — `40ab59d0` for Dec 22-28 |
| M3 waterfall lines cent-exact | **PASS** — compensation/trailer/ELD/IRP all exact |
| **M4 ADJ-7 canonical allocation** | **PASS** — exactly three recoupment lines with correct deferral linkage: full+full+partial, untouched deferral absent — the sharpest possible shape (full, full, partial, untouched) in a single measurement |
| M5 net cent-exact | **PASS** — $859.24 exactly |
| M6 approval (controller, SoD) | **PASS** — `auth.step_up_verified` 21:19:32 → `settlement.approved` 21:19:45 |
| M7 posting (accounting, journal) | **PASS** — `auth.step_up_verified` 21:22:34 → `settlement.posted` 21:26:13 — genuine ceremony texture on both privileged transitions |
| M8 event-plane distribution | **PASS** — exactly three recoupment events cent-exact with correct per-deferral lineage; none for the untouched deferral |
| M9 post-posting balances | **PASS** — fully-recouped small deferrals retire to exactly zero; `bbbbbbb1` recouped cumulatively exact (**28015 = 17143 + 10872** across two independent partial recoupments), outstanding exactly **$719.85**; untouched deferral byte-identical ($216.00, zero recouped) |
| M10 management render | **PASS** — all three recoupment amounts + net cent-exact |
| M11 portal render | **PASS** — identical texture to the protected party |
| X1 cross-altitude consistency | **PASS** — byte-identical both altitudes |

## Doctrinal textures proven for the first time

1. **ADJ-7 canonical ordering is runtime-real**: allocation follows ascending stable deferral identity, NOT input order, NOT age, NOT size — capacity is scarce and the ordering decides WHICH deferral is paid, so the machine makes it permutation-invariant. Measured with the decisive shape: the largest deferral (`bbbbbbb1` $828.57) partially recouped while the smaller `cbe5cae3` $216.00 receives nothing — outcome explicable only by UUID ordering, since both age and size orderings predict otherwise.
2. **Partial recoupment of the marginal deferral**: exactly the remaining capacity, cent-exact — no rounding slop at the boundary.
3. **Cumulative derivation across partial events**: recouped amounts derive correctly across multiple independent partial recoupment events on the same deferral (17143 + 10872 = 28015 exact).
4. **Zero-outstanding rows persist in open-balances** with outstanding exactly 0 — the derivation view does not filter retired deferrals at the view level (the sweep query's `amount_outstanding_cents>0` filter handles eligibility). Registered as texture, not finding: zero rows are truthful.
5. **Temporal maturity sweep incl. dispute exclusion**: the sweep query (`lib/actions/settlements.ts:217-224`) carries `dispute_status<>'disputed_frozen'` — the dispute-lifecycle interaction remains the one unmeasured deferral-plane texture, now precisely registered.

## Harness textures canonized this cycle
- The step-up fill failures of prior cycles were impatience artifacts in part: posting transitions can take ~15s to process; state watching at 5s intervals shows the url transition arriving late. Genuine ceremonies complete when given honest time.
- Audit texture confirms approval/posting each carry their own `auth.step_up_verified` within seconds of the privileged write — ceremony scoping per action class working as designed.

## Reproduction
Harnesses `.tmp-tp-multi-recoup.ts` (construction+lifecycle), `.tmp-tp-probe-post.ts` (posting probe), `.tmp-tp-multi-measure.ts` (measurement legs) — ephemeral per convention.
