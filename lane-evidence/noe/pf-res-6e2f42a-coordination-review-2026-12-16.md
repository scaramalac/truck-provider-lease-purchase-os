# Noe coordination review — Arsen `6e2f42a` PF-RES erratum candidate

**Date:** 2026-12-16 ~16:35 UTC
**Scope:** fast coordination/static review only. Viktor/Alva empirical probes remain the acceptance gate; Security's mechanism PASS is important convergent evidence. This note does not reject the candidate wholesale.

## Immediate certain CI blocker

`6e2f42a` is scan-red before Gate-C or tests because it mutates the grandfathered oversize artifact `docs/evidence/gate-c-final-zero-count-scan.json`. CI exact failure: `grandfathered-artifact-mutated`, 5,747,958 bytes, sha256 `45fbe8be73ca8953d4e79f2b8b9043ab4693403302a95aff21d5962a53b7c15a`.

Minimum repair: restore that file byte-for-byte to the grandfathered object/hash and do not commit regenerated scan output there. Gate-C scan evidence belongs in ephemeral CI/local artifacts or compressed/extract evidence under the artifact doctrine, not mutation of the grandfathered object. Until this is fixed, `validate` cannot produce the required exact-tip heavy-validation signal.

## Gate-C adjudication dependency

The commit adds scan registrations through at least `scan-359` with pending security-reviewer spot-adjudication. Even after the artifact revert, final Gate-C closure may remain red until Security/Pluto adjudicates the new batch. `scan-349` was already separately requested for QA's F2 seed registration; `scan-350..359` now need batch review as PF-RES fixture registrations. This is bookkeeping once substance is accepted, but it is part of exact-tip closure.

## Two substantive verification points probes should cover

1. **Posting-integrity active-event symmetry.** CTO `fd11384` ruled the exact-one assertion must count economically active events, excluding reversal-paired rows. `assert_settlement_floor_posting_integrity` correctly excludes reversal-paired rows in the line-side checks, but its `orphan_events` query still counts raw `recoupment` events without the same active/unpaired filter. A neutralized orphan event can therefore make posting fail even though CTO says neutralized rows are economically inert everywhere counted. This may be narrow because lawful draft-era events normally match lines, but it is a visible asymmetry against the ruling.
2. **Unstructured null-lineage reversals.** New app/migration reversal paths populate `reverses_event_id`, and when present the trigger enforces exact original/amount/one-reversal semantics. However the trigger still allows `event_type='recoupment_reversal'` with `reverses_event_id is null`. That bypass row cannot corrupt net arithmetic beyond existing bounds, but it evades structured exact pairing and creates inconsistent active-event semantics (netting subtracts it, while pairing-aware capacity/correspondence does not). If the frozen phrase "structured reverses_event_id lineage" means every new reversal must carry lineage, the trigger should reject null lineage for new reversal rows; if legacy/null rows are intentionally tolerated, CTO should explicitly say so.

## Positive observations

The central CAPORDER shape appears correct: status flips to `posted` before reconstruction in the same transaction; reconstruction is deterministic (`order by sl.created_at, sl.id`); the trigger requires the recouping statement to be posted; week capacity counts posted unpaired events and is evaluated under a week-scoped advisory lock. Legacy neutralization, C-1, C-2, event_seq derivation, reversal pairing/backfill, and posting-time exact-one are all materially present. This is much closer to the frozen contract than `157ba88`; the remaining question is exact conformance plus empirical probe behavior, not architectural direction.
