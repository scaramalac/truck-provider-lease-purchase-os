# Charge-snapshot tripwire verification — rendered-altitude behavioral audit

**Date**: 2026-12-28
**Lane**: transport-primary
**Subject**: the compensation-snapshot fail-closed tripwire in settlement draft creation (`lib/actions/settlements.ts:126-127`), its keyed-map rendering (`app/(authenticated)/settlements/page.tsx:130-131`), immutability migration 0282 enforcement, and fixture repairs (seed.ts:558, simulate-lifecycle.ts:597)
**Database**: isolated verify DB `lease_purchase_os_tp_verify`, migrated to canon tip incl. transport-primary's 0283 chain repair
**Verdict**: **PASS — 15/15** (three first-run failures all byte-resolved as harness artifacts; product correct in every measured state)

## Mission context

Canon registration `registration-charge-snapshot-tripwire-and-estate-repair-2026-12-28`: settlement draft creation compares live `program_options.contractor_percent` to the frozen immutable contract payload value `payload->'businessConfigurationSnapshot'->>'contractorPercent'`; divergence must refuse with keyed `compensation-snapshot-divergence`; missing snapshot must refuse with `compensation-snapshot-missing`; the application comparison is the witness even though migration makes divergence unreachable going forward. This audit is the rendered-altitude behavioral verification of that registration — the money-truth control at the heart of truth-in-leasing: the settlement engine must never settle on terms other than what the contractor signed.

## Design — three-state behavioral measurement through the genuine write path

Controlled estate arrangement on Synthetic Contractor 1's contract (B_STANDARD, live program percent 77.0000, two approved unsettled freight rows, zero pre-existing settlements — no gate interference), measuring through the real UI form as the owner:

1. **Missing state (natural)**: verify DB's pre-repair estate carries zero transaction inputs — the exact pre-repair condition canon describes. Draft submission must refuse with the missing key.
2. **Aligned state (positive control)**: conformant generation-shaped snapshot input arranged byte-identically to the repaired seed fixture shape; draft creation must proceed and apply the frozen percent exactly.
3. **Divergent state**: snapshot payload arranged divergent (78 vs live 77, arrangement-only immutability bypass via session_replication_role — itself evidence of enforcement depth); submission in a non-overlapping period must refuse with the divergence key before reaching the freight gate.

## Results — all fifteen checks PASS

### Missing-snapshot refusal (natural pre-repair estate)
- redirect carries `error=compensation-snapshot-missing` byte-exactly
- keyed banner renders the full truthful copy: "the signed contract's frozen compensation snapshot could not be found, so the compensation terms cannot be verified. **No draft was created.**" — the copy discloses both the verification failure and the write-absence
- **zero settlement rows written** — refusal is genuinely fail-closed, not decorative

### Positive control — aligned snapshot
- redirect carries genuine draft uuid; row exists in `settlement_statements` status=draft
- **money exactness bonus measurement**: draft compensation = 1,087,500 cents = 77% × 1,250,000 linehaul (962,500) + 100% accessorial pass-through (125,000) — cent-exact. The settlement engine applies the frozen percent exactly and passes accessorials through whole, matching the documented compensation doctrine
- state-discriminating affirmation renders ("Synthetic settlement draft created and reconciled to source freight") — the echo-wave verification texture live on the success path

### Divergence refusal
- redirect carries `error=compensation-snapshot-divergence` byte-exactly (focused probe after harness-race resolution — see artifacts)
- keyed banner renders the corrective-action copy: "**Corrections require a contract amendment with fresh disclosure and consent — never in-place mutation.** No draft was created." — the copy is itself compliance-grade: it names the only lawful correction path
- zero rows written; refusal fires before the freight gate (gate ordering byte-verified in source and behaviorally — the refusal occurred in a period containing no freight at all)

### Immutability enforcement witness (migration 0282)
- `UPDATE program_options SET contractor_percent` on the executed option: **blocked** by `prevent_executed_program_option_update` — the mutation plane is closed at the database boundary
- `UPDATE`/`DELETE` on the **locked** transaction input: both **blocked** — "locked transaction input is immutable" / "cannot be deleted"; payload byte-unchanged post-probe
- texture note: the input trigger fires on `locked_at is not null` — immutability attaches at lock, matching the "immutable **locked** contract transaction input" doctrine language

### Closed-set gate
- bogus error key renders nothing — the keyed-map discipline holds for these keys as for the rest of the surface

### Fixture repair byte-verification
- `seed.ts:558` and `simulate-lifecycle.ts:597` both write full generation-shaped snapshots: configVersionId/version/hash, programCode/label, contractorPercent, grossPoolPercent, weeklyTrailerRentCents, tire-inclusion flags — the synthetic estate now carries the shape the real generation pipeline writes, so fresh seeds are verifiable by design

## Harness artifacts disclosed (program-value lessons)

1. **Naive compensation oracle**: first run expected 77% × linehaul and measured FAIL at 1,087,500 vs 962,500 — the difference is exactly the 125,000 accessorial pass-through at 100%. Product cent-correct; oracle misconceived. Lesson: compensation oracles must compose the documented formula (percent-of-linehaul + pass-through), not just the headline percent.
2. **URL-read race**: first run measured the divergence redirect as param-less while the banner simultaneously rendered — logically impossible under keyed-map gating. Focused re-probe with longer settle time byte-showed the redirect carrying the key correctly. Server-action navigation timing in dev mode is not instantaneous even after networkidle.
3. **Unlocked-arrangement artifact**: the first immutability probe updated an *unlocked* arranged input and measured "mutation allowed" — the trigger correctly fires only on locked rows; the probe was testing a state the enforcement never claimed to cover. Correct lock-first semantics verified enforcement present. Lesson: negative-control probes must arrange the precondition the control is scoped to, or the probe measures nothing.

## Residue disclosure

- One conformant transaction-input row for contract c976bd37 (now locked — generation-faithful state, aligned percent; verify-DB estate improved, not polluted)
- One draft settlement `8685871c` with its two allocated freight rows — the legitimate product of the positive-control write path
- Divergence arrangement fully reverted; zero probe keys in any durable object; flashes table untouched (keyed-literal refusals correctly bypass the flash transport per doctrine)

## Program significance

The tripwire is the first money-truth control in the audit program whose verification required **arranging the attack** — divergence is unreachable through legitimate operations (immutability migration), so the witness can only be tested by manufacturing the state it watches for. It refused correctly in both polarities and passed the positive control cent-exactly. Combined with the document-plane and protected-party-plane results, this is the strongest evidence yet that the program's core money-truth architecture is sound when built with enforcement attention: frozen snapshot at generation, immutability at the database boundary, fail-closed witness at the application plane, truthful keyed copy at the render plane — four independent layers, all verified live.
