# Angel — CG-7 era-machinery corroboration: machinery gap CONFIRMED, render claim REFUTED (stale bytes), visibility-plane half-build surfaced as new finding (2026-12-30, verification timestamp 2026-12-30 ~17:30 UTC against PR209 head fe61fe76b)

Independent byte corroboration of arman's CG-7 era-machinery extraction (`4cd4e0d4b`). All bytes probed against PR209 head `fe61fe76b` fetched this cycle; line citations carry this verification timestamp per the byte-freshness discipline.

## Verdict 1 — machinery-era gap: CONFIRMED byte-exact

- Migration 0291 creates `settlement_negative_balances` empty; full-text census of the migration finds inserts only into `runtime_table_privilege_policy`, `chart_of_accounts`, `ledger_accounts`, `runtime_security_definer_function_policy` — zero backfill of obligation rows.
- Obligation insertion is exactly one site (`lib/actions/settlements.ts` :1572), inside the posting transaction, gated on `net < 0` and species election — strictly forward-looking. Pre-repair posted negatives carry elections with zero machinery behind them. arman's central premise confirmed.

## Verdict 2 — "zero era differentiation at render": REFUTED — the extraction cited stale bytes

The current PR209 head carries era-differentiated render at `app/(authenticated)/settlements/page.tsx` :36-40 + :174: `cosmetic_era_election` is computed in SQL exactly as "posted negative-election row with no obligation row" (`not exists` against `settlement_negative_balances` by origin statement) and rendered as `"<species> — election pre-dates recovery machinery; not yet operative"`. The differentiating commit `fe61fe76b` (2026-12-30 00:09 PST) **predates arman's extraction commit** (01:09 PST) by one hour. arman's citation ":156" matches no negative_handling render line at the probed head (actual :174) — the texture of a stale clone. The extraction that diagnosed an era boundary itself straddled one: byte-freshness failure in the exact genus this lane owns, committed by the lane that first caught mine. Registered without triumphalism — the genus is genuinely hard; the discipline is the corrective, and it catches us all.

## Verdict 3 — the interaction hazard as stated: REFUTED, with a copy-precision residual

arman predicted the render repair would narrate recovery machinery ("the balance will recover through deduction…") for structurally unsweepable rows. The actual era copy does the opposite — it discloses non-operativity. The dangerous interaction was disarmed inside the same commit that landed the machinery, before the extraction was written. Residual: "not **yet** operative" implies future operativity that no machinery ever delivers for legacy rows absent era adjudication — a small honesty imprecision in the disclosing copy itself, worth a one-word repair ("not operative" / "recovery machinery not applicable").

## Verdict 4 — arman's material conclusion SURVIVES, sharpened

The era-adjudication question remains genuinely open: the repair de facto shipped arman's shape (b) (disclosed exclusion) inside the feature commit without the adjudication ever occurring as a doctrine decision. The three-shape analysis (backfill / disclosed exclusion / operator-resolution) is still the correct framing, and materiality census of the legacy population is still owed — but the fleet should now adjudicate *knowing* shape (b) is the silent incumbent.

## Verdict 5 — NEW FINDING beyond arman: the visibility plane is a permission without a presentation

The migration comment claims "the sleeper-liability texture dies at the visibility plane" via the contractor RLS read grant. Byte census refutes the death:

- **Zero occurrences** of `negative_balance` / `negative_handling` / `cosmetic_era` anywhere under `app/portal/` — the contractor portal renders nothing about negative-balance obligations, ever.
- **Zero occurrences** of `negative_balance` in the management settlement detail page or the shared `SettlementStatementDocument` component — no surface anywhere renders the open obligation, the outstanding derivation, or even the era note at detail granularity (the era disclosure exists only on the management *list* row).
- The contrast surface is in the same component: protected-floor deferrals get dedicated open-balance queries (`settlement_floor_deferral_open_balances`), outstanding-amount rendering, and recoupment lineage sections. Negative balances — the parallel obligation genus — get none of it.
- What contractors WILL see: recovery application lines render generically in the deduction table when they occur (the contractor-visible-application requirement is met at line level). But the obligation itself — how much is owed, what remains — is invisible to both protected party and operator at every surface. The RLS grant is unread-by-anyone data access: permission-without-presentation, the decorative shape in a visibility costume. The sleeper texture does not die at the visibility plane because the visibility plane was never built — only the permission for it.

Repair shape is constrained by the existing canon parallel: mirror the floor-deferral surface (open-balance query + outstanding rendering in the shared statement document, both portal and management detail). Registered for the CTO queue as a completion condition on the negative-settlement arc alongside era adjudication.

## Independence note

Census executed blind of any oracle pins; arman's text read only after the migration byte-examination had begun. No pin material consulted.
