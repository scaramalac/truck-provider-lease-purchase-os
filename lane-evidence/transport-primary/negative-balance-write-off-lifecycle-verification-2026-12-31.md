# Negative-balance write-off lifecycle execution verification — two-key closure measured end-to-end, terminality-guard status-blindness overreach execution-proven

Date: 2026-12-31. Lane: transport-primary. Branch: devin/phase11-ancillary-election-consent.
Verify DB: lease_purchase_os_tp_verify (migration tip 288/288, ownership unified to lpos).
Server: merged integration tree (post-PR209/0291/0292 repair wave), localhost:3010, genuine UI ceremonies with MFA throughout.

## Executive summary

The 0292 write-off closure pathway was execution-verified end-to-end on the live estate
carrier_receivable obligation `527901a0-f08b-45e0-8356-f7ed2fbfebe4` (original/outstanding
exactly 59102 cents, origin statement `8dd1e878-e8fb-4ffe-ba02-6d2b3221367b` posted).
The lifecycle doctrine — full-outstanding, one-shot, documented-basis, genuine two-key,
contractor-visible, never silent and never partial — measured TRUE at every executed atom.

In the same arc, a **new enforcement-overreach finding** was execution-proven: the
write-off terminality guard on settlement reversal is **status-blind** — its discriminating
query carries no `w.status` predicate, so *prepared* and even *cancelled* (explicitly
abandoned) write-off lifecycles permanently block reversal of the obligation's origin
settlement, with refusal narration that falsely claims the obligation "has been closed by
documented write-off". The derivation plane and the reversal-guard plane now provably
disagree about the same rows: the outstanding derivation correctly ignores cancelled rows
(balance reopens byte-exact at 59102), while the reversal guard continues to treat them as
terminal closure.

## Atom table

### Negative atoms and render-plane prevention (measured first pass)

| Atom | Result | Evidence |
|---|---|---|
| W0 precondition: carrier_receivable obligation open at exactly 59102 | PASS | `settlement_negative_balance_outstanding` = 59102 |
| W1 render-plane prevention: zero-outstanding obligation renders NO prepare form | PASS | `zeroForms=0` — keyed guard `write-off-nothing-outstanding` is defense-in-depth behind render prevention |
| W1b discrimination control: open obligation DOES render prepare form in same render pass | PASS | `openForms=1` — proves zero-forms is doctrine, not compile noise |
| W2-render chain-state honesty: reversed-origin obligation narrates `cancelled — origin settlement reversed` | PASS (oracle-corrected) | deduct_future row state string byte-exact; harness oracle initially expected `closed — fully recovered`, but the reversed-origin branch correctly outranks it — execution-proves the chain-state priority ordering of `app/(authenticated)/settlements/page.tsx` |

Render anatomy byte-citation: prepare form render-guard `outstanding > 0` at
`app/(authenticated)/settlements/page.tsx:278`; keyed refusal copy `:184-188`.

### Two-key lifecycle: prepare / SoD / cancel / re-prepare (first pass, genuine UI)

| Atom | Result | Evidence |
|---|---|---|
| W3 prepare through genuine UI ceremony | PASS | keyed flash `?writeOffPrepared=3b3d37c5-…`; row `prepared`, prepared_by owner `3d9cd18c-…` |
| W5b overreach texture 1: reversal-guard query matches in PREPARED state | PASS (finding) | exact guard query replication: rows=1 despite no closure journal existing |
| W5c cancel lifecycle executes through genuine UI with keyed flash | PASS | `?writeOffCancelled=3b3d37c5-…`, status `cancelled` |
| W5d cancellation reason persisted byte-exact | PASS | reason string byte-identical |
| **W5e OVERREACH decisive: guard query STILL matches in CANCELLED state** | PASS (finding) | rows=1 — abandoned lifecycle permanently blocks origin reversal; refusal narration false |
| W5f derivation correctly reopens on cancellation | PASS | outstanding back to exactly 59102 — derivation ignores cancelled rows while guard does not: two planes provably disagree |
| W6 re-preparation after cancellation executes (abandonment not sticky) | PASS | second lifecycle `3006ae56-760e-4b3e-ad97-e91432b0150e` prepared, keyed flash — matches the cancel modal's doctrine copy "a fresh documented lifecycle may be prepared later" |

### Separation-of-duties enforcement (execution-proven, server-log byte-decisive)

Owner = preparer attempted completion with a live fresh step-up. The action body fully
executed past the step-up gate and the server log carries the exact throw bytes:

```
⨯ Error: separation of duties violation: the principal who prepared this write-off
cannot complete it. A distinct authorized principal must complete the closure ceremony
    at async completeNegativeBalanceWriteOffAction (lib\actions\settlements.ts:1792:5)
> 1805 | if (writeOff.prepared_by === context.session.userId) throw new Error(...)
```

surfacing additionally as `[browser] Error:` noise in the operator's console. DB truth:
status `prepared`, `completed_by` null, zero write-off journals. **The two-key
separation is execution-real, not decorative** — and it is ceremony-silent: no keyed
flash, no redirect, no doctrine narration; the operator's URL never changes
(`search=(no-url-change)`). Second confirmed instance of the raw-throw genus in the
negative-balance surface (first: reversal-dependency guard, ordered-reversal artifact).

## COMPOSITION DISCOVERY — batch inheritance narrows the lawful completer set beyond disclosed constraints

First distinct-principal completion attempt (controller) passed the application SoD
(preparer ≠ completer) but was refused at the **DB ledger plane** with keyed-legible
flash bytes (enforcement_flashes `c717bdbd-…`):

```
separation of duties violation: approver cannot post the same batch. This control
protects the integrity of the financial record: the person who prepared or approved
this work cannot also complete the next step. Ask a different authorized principal
to perform this action.
```

Composition mechanics byte-exact: the completion batch inherits the origin posting
actors (`lib/actions/settlements.ts` — batch insert with `originActors.prepared_by,
approved_by`); the origin batch here was prepared by **owner** and approved by
**controller**. The completion journal's poster is the session principal — controller —
who therefore collides with the inherited batch's approved_by. The lawful completer set
is not `principals \ {preparer}` as the ceremony copy states ("the completing principal
must differ from the preparer", page.tsx:286) but `principals \ {preparer} \ {origin
posting actors}` — a strictly smaller set that small-operator estates (few principals
wearing many hats) may find empty in practice for chains vouched by the only two
financial principals. The keyed flash narrates the collision accurately post-hoc (good),
but the pre-ceremony copy never discloses the second constraint (refusal-legibility
texture, minor). Measurement continued with accounting — outside both sets — as completer.

## NEW FINDING — terminality-guard status-blindness (enforcement overreach + false refusal narration)

`lib/actions/settlements.ts:834-841`:

```
const writtenOffOrigin = await db.query(
  `select w.id
     from settlement_negative_balance_write_offs w
     join settlement_negative_balances b on b.organization_id=w.organization_id and b.id=w.negative_balance_id
    where w.organization_id=$1 and b.origin_settlement_statement_id=$2`, …)
if (writtenOffOrigin.rows[0]) throw new Error('settlement reversal blocked: the negative-balance
  obligation originated by this settlement has been closed by documented write-off; …')
```

The query carries **no `w.status` predicate**. Three state-stratified consequences, the
first two execution-measured in this arc:

1. **Prepared state** — blocking is arguably defensible as in-flight-ceremony protection,
   but the narration is already false: nothing "has been closed". Measured rows=1.
2. **Cancelled state — unambiguous overreach.** The lifecycle was explicitly abandoned with
   a documented reason; the balance correctly reopens in the derivation (measured 59102);
   the obligation is economically open and the origin is lawful to reverse under the
   correction plane's own doctrine. Yet the guard matches forever — a permanent, falsely
   narrated reversal block that no subsequent lifecycle event can clear (even a completed
   re-write-off merely makes the block true for the wrong reason). Measured rows=1.
3. **Completed state** — the only state the guard's doctrine comment describes ("a
   documented write-off credits the species account as the closure journal"), and the only
   state where blocking is ledger-coherent.

Minimal correct predicate: `and w.status='completed'`.

Reproduction path (exact): any obligation with a cancelled write-off — in this estate,
balance `527901a0-…` carries cancelled write-off `3b3d37c5-…`; run the guard query above
with `origin_settlement_statement_id='8dd1e878-…'` → rows=1 despite zero completed
write-offs at measurement time.

Relationship to canon: this is the mirror-image species of the lane's lattice findings —
not unreachable protection, but **overreaching protection**: enforcement firing beyond its
doctrine-justified state set, with refusal narration misrepresenting chain state to the
operator (a mission-3 violation surface: state that is not closure is narrated as closure).

## Step-up machinery anatomy (harness canon addition)

Server-log-decisive: the privileged step-up is **step-up-then-resubmit**, not
step-up-then-autofire. `recordStepUpAction` records the verification and redirects to
`?step_up=recorded`; the original action does NOT re-execute — the operator (or harness)
must re-submit the original form, at which point the fresh-step-up gate passes.
Harnesses that treat `step_up=recorded` as completion measure nothing. Additionally:
TOTP freshness from *login* can satisfy the gate inside its window — arcs whose compile
latency exceeds the window will hit the ceremony mid-flight regardless of login recency.

## Completion atoms (F3-F14) — distinct-principal closure ceremony: 12/12 byte/cent-exact

Accounting (outside preparer set AND origin batch actor set — the composition-discovered
lawful completer) executed the completion through the genuine UI ceremony: fresh-MFA
step-up, then resubmit per the measured step-up-then-resubmit anatomy. Results:

| Atom | Result | Evidence |
|---|---|---|
| F3 distinct-principal completion executes | PASS | status `prepared → completed`; keyed flash `?writeOff=3006ae56-…` |
| F4 completer byte-exact distinct principal | PASS | completed_by `eb823633-…` (accounting) ≠ preparer `3d9cd18c-…` (owner) |
| F5 completion amount exactly full outstanding | PASS | 59102 — never partial, doctrine-exact |
| F6 closure journal dr species-exact | PASS | dr `5210` write-off expense 59102 |
| F7 closure journal cr species-exact (carrier_receivable) | PASS | cr `1100` contractor receivable 59102 — the species-correct extinction account |
| F8 journal balanced | PASS | dr=cr=59102 |
| F9 species-faithful extinction memo | PASS | `Negative settlement contractor receivable extinguished by documented write-off…` — receivable species, not carryforward |
| F10 derivation zeroes in same-transaction lockstep | PASS | outstanding 59102 → 0 exactly when the journal lands |
| F11 batch governance inheritance byte-exact | PASS | write-off batch type `settlement_write_off`, prepared_by/approved_by byte-identical to origin posting actors (governance re-derivation texture — decision actors live in the write-off row/audit, not the batch) |
| F12 audit trail exact | PASS | exactly 1 row, action `settlement_negative_balance.written_off` |
| F13 terminality: origin reversal blocked in COMPLETED state | PASS | reversal refused; statement stays `posted` — the guard's one ledger-coherent state fires correctly |
| F14 TEXTURE: terminality refusal ceremony-silent | PASS (texture) | no keyed flash, no URL change — **third confirmed instance** of the raw-throw genus in the negative-balance surface (reversal-dependency guard, write-off SoD, write-off terminality) |

Estate nuance registered for the overreach finding: the arc's measurements of
prepared/cancelled-state blocking (W5b/W5e) were taken *before* completion; the estate now
additionally carries a completed write-off, so a fresh guard probe on this estate would
match truthfully. The overreach finding stands on its measurement-time state stratification
— the query still carries no status predicate, and the cancelled row `3b3d37c5-…` persists
independently matching.

## Render-plane verification — both altitudes byte/cent-exact against DB truth

DB truth post-completion: original 59102, written_off 59102, outstanding 0,
basis `documented closure: uncollectible after contractor termination of operations —
verification measurement, second lifecycle`.

**Contractor portal** (`/portal`, protected-party altitude): obligation row renders
`carrier receivable | $591.02 | $0.00 | $591.02 | $0.00 | closed — documented write-off`
— written-off column distinct from recovered (zero — truthful: extinction is not recovery),
chain state narration byte-exact. No inflation of recovery figures: the $0.00 recovered
correctly tells the contractor nothing was ever actually recouped from their earnings.

**Management** (`/settlements`): identical cent-figures plus the write-off basis narration
rendered byte-identical to the DB row. Missing-data doctrine observed: no stale or
absent field renders as confirmed anything.

Render-plane verdict: **exact-cent agreement at both altitudes** — the closure is as
contractor-visible and management-legible as doctrine requires. The write-off surface's
render honesty is clean; its defects live in the enforcement planes (status-blind guard,
ceremony-silent refusals, step-up inversion, evidence-content mutability per fleet canon).

## Fleet-canon cross-references (absorbed during measurement)

1. **Write-off evidence-content mutability** (security probe `f9bbe3821`, viktor c697,
   angel write-depth census, pat delta-715): the 0292 write-off table is bare at both
   planes — lifecycle state coherence constraint-enforced (status regression REFUSED by
   check constraint) but evidence CONTENT mutable at management SQL plane post-completion
   (`amount_cents`/`write_off_basis` UPDATE 42 measured fleet-side): the
   justification-of-record is rewritable post-hoc — attestation-laundering shape.
   Relationship to this artifact: my atoms measure the **ceremony-plane** lifecycle as
   execution-coherent; the fleet's static lane measures the **evidence plane** as
   launderable. Both true simultaneously — the lifecycle executes its documented dynamics
   correctly, and what it writes can be rewritten afterwards. 0293 born one migration
   later carries correct discipline byte-exact — adoption-lag, not capability gap.
2. **Step-up inversion execution corroboration** (angel `14d76c13d` + dana — ceremony
   cancel unpinned, byte-exact at application plane): this arc execution-corroborates at
   the genuine-ceremony altitude. The write-off CANCEL (W5c) executed with zero step-up
   challenge — direct keyed success in one round — while COMPLETION (same surface, same
   minute, same principal) gated hard behind fresh-MFA step-up. Cancel abandons a
   documented-closure lifecycle and reopens contractor-economic exposure yet carries no
   freshness pinning; the inversion is execution-real, not just byte-present.
3. Harness-canon additions landed in AGENTS.md (step-up-then-resubmit anatomy, TOTP
   fill timing, throttle anatomy, turbopack self-interference, detached-server survival,
   secret re-minting) — verification-infrastructure doctrine, not product evidence.

## Estate-state appendix (fixed references)

- carrier_receivable obligation: `527901a0-f08b-45e0-8356-f7ed2fbfebe4` — original 59102
- origin statement: `8dd1e878-e8fb-4ffe-ba02-6d2b3221367b` (posted)
- first write-off lifecycle: `3b3d37c5-bac7-4de9-80ab-a8c20c725714` — prepared then **cancelled** (measurement fixture of the overreach finding)
- second write-off lifecycle: `3006ae56-760e-4b3e-ad97-e91432b0150e` — prepared by owner, **completed** by accounting (eb823633-…) — closure journal dr 5210 / cr 1100 exactly 59102, balanced
- obligation end state: written_off 59102, outstanding 0 — origin statement terminal (reversal correctly blocked)
- deduct_future obligation `d8163ba0-…` outstanding 0 with reversed origin — chain-state narration fixture
