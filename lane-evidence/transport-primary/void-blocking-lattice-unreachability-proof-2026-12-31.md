# Cross-settlement void-blocking lattice — static reachability proof: dead enforcement (species-8 at lattice depth), execution-anchored

Transport-primary continuous verification, 2026-12-31 (branch `devin/phase11-ancillary-election-consent`, evidence-only). Probe arranged a live cross-settlement recoupment chain and attempted the void the lattice exists to block; the attempt succeeded — and byte-reading the machinery then proved the blocking lattice **can never fire under any estate**. Oracle errors made en route are registered honestly; the final chain is byte-cited at every link.

## 1. Execution measurement this cycle

Arrangement: the re-drafted floor-truncation week (Mar 23–29, statement `11d2344b-a2be-4ca1-96f7-24bc3ed442dc`, status `draft`) had re-originated the three deferrals (trailer 1500 / eld 4602 / irp 6500 = 12602). A recouping draft (`c143f067-d9b3-46ff-9fcb-da7c543f7ed9`, Mar 30–Apr 5, $2000 linehaul → comp 154000, cash-before-recoupment 107898, cap 21974) was then drafted through the genuine UI — capacity and cap both permitted full recoupment of 12602.

Measured outcome:

- **Zero recoupment lines in the recouping draft** — despite mature (strictly-later-week), undisputed, outstanding-in-event-terms deferrals. (My initial oracle expected full recoupment — oracle error, see §3.)
- **Zero recoupment events at draft time** — consistent with design (PF-RES-1: recoupment events are posting-time only, `lib/actions/settlements.ts:421-459` validates they must not exist before posting).
- **Void of the origin draft executed without any blocking** — `?voided=11d2344b-…`, status `draft`→`void`, three `deferral_cancellation` events written (1500/4602/6500 exact). No refusal keyed or silent — because there was nothing to block: no recoupment events existed or could exist against those deferrals.

## 2. The unreachability proof — byte-cited chain

The void path contains a blocking lattice (`lib/actions/settlements.ts:1173-1184`): for each deferral originated by the statement being voided, net unreversed recoupment (`recoupment` minus `recoupment_reversal` events) > 0 throws `settlement void blocked: … unreversed recoupment events from later settlements; void or correct those settlements first`. The chain that proves this throw is unreachable:

1. **Recoupment events are written only at posting** of the recouping settlement (design comment and validation `:421-459`: "no recoupment events exist before posting by design").
2. **The recoupment sweep only sees deferrals whose origin statement is POSTED**: draft-time selection (`:217-227`) reads `settlement_floor_deferral_open_balances`, whose view definition joins `settlement_statements origin_activation ON (… AND origin_activation.status = 'posted')` — verified against the live verify-DB view definition (`pg_get_viewdef`). Unposted-origin deferrals are invisible to the sweep regardless of maturity, dispute status, or outstanding balance — which is exactly why the measured recouping draft correctly swept zero.
3. Therefore unreversed recoupment events against a deferral **imply its origin statement is (and remains) posted** — status transitions are monotonic forward; posted is terminal-or-corrected, never back to draft/approved.
4. **The void guard excludes posted statements absolutely** (`:1140`): void requires `status IN ('draft','pending_review','approved') AND journal_entry_id IS NULL` — a posted statement carries a journal and fails both tests.
5. ∴ For every voidable statement, its originated deferrals can never carry recoupment events; for every statement whose deferrals carry recoupment events, the statement is not voidable. **The blocking lattice's throw is dead code** — well-formed, byte-readable, doctrinally narrated enforcement that can never execute.

This is species-8 (enforcement theater) at lattice depth, with a distinguishing texture: unlike the election theater (zero machinery), here the machinery is *complete and correct-shaped* — the unreachable thing is its only firing condition, killed by the composition of two individually-coherent guards (the posted-only sweep join and the pre-posting-only void guard). Each subsystem is internally consistent; the composition makes the cross-settlement protection vestigial. Which guard is doctrinally wrong is an adjudication question (does doctrine intend posted-statement voiding? or recoupment of unposted origins?) — registered, not adjudicated.

## 3. Oracle errors registered honestly (oracle-discipline canon)

Two initial oracle failures this cycle were measurement error, not product defects:

- **Expected full recoupment in the recouping draft** — wrong because the posted-only join (§2.2) excludes draft-origin deferrals. The measured zero was doctrine-correct.
- **Suspected event-plane incoherence** (cancellation events without origination events) — wrong because the event model treats the deferral ROW as the origination fact; `amount_outstanding = amount − reduction_events` with no `origination` event type anywhere in the estate (census: 12 cancellation / 16 recoupment / 8 reversal, zero origination — by design). Post-void outstanding = amount − cancellation = exactly zero per deferral. Event plane coherent.

Rule reaffirmed: species-magnitude or structural anomalies are oracle-candidates first; doctrine-exact reading precedes registration.

## 4. Supporting textures measured

- Cancellation events carry machine-composed doctrine narration embedding the operator reason (replication of the void-cycle texture, second instance).
- Estate consistency post-void: the recouping draft `c143f067` remains in `draft` with zero recoupment lines — now correct in both directions (the deferrals it might someday sweep no longer exist as outstanding).
- The lattice's existence implies design intent for a protection the composition cannot deliver — the renderer copy on the void button ("cancelled obligations… ledger was never posted") remains accurate for every void that can actually execute, so no render-truth discrepancy attaches; the finding is enforcement-plane.

## 5. Reproduction

Arrange: any draft statement that originates floor deferrals (floor-truncated week), then any later-week draft for the same contractor with sufficient cash above floor. Observe zero recoupment lines (posted-only join). Void the origin draft through `/settlements` — succeeds unconditionally. Byte-verify: `settlements.ts:1140` (void guard), `:1173-1184` (lattice), `:217-227` (sweep selection), view `settlement_floor_deferral_open_balances` join `status='posted'`, `:421-459` (posting-only events).

## 6. Honest limits

- The proof is static composition + execution-anchored at both ends (zero-sweep measured; unblocked void measured). Not executed: an artificial violation path (directly inserting recoupment events against a draft-origin deferral then voiding) — such arrangement would prove the throw *fires when its inputs exist* but would not change the unreachability composition; registered as available-but-unneeded.
- Whether doctrine intends posted-statement voiding (making the void guard the defect) or pre-posting recoupment (making the view join the defect) is not adjudicated here.
- `pending_review` status never observed in this estate — included in the voidable set per `:1140` but its lifecycle texture is unmeasured.
