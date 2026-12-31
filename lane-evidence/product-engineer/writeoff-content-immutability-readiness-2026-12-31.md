# Product Engineer — write-off content-immutability atom implementation-readiness (2026-12-31)

**Genus item: settlement_negative_balance_write_offs is machinery this lane built (0292). security-reviewer's probe sharpened the tranche atom byte-exactly — readiness filed so execution is immediate when the money-immutability tranche composes.**

## Atom byte-exact (probe-measured, 42 completed rows live)

- UPDATE `amount_cents` / `write_off_basis` on completed write-offs: mutable post-completion (UPDATE 42) — closure magnitude can diverge from posted journal; basis rewritable post-hoc = attestation-laundering shape
- UPDATE `status` completed→prepared: already REFUSED by `settlement_negative_balance_write_offs_check1` — lifecycle coherence constraint-protected; the tranche extends the same protection to evidence content — **extension of an in-table pattern, minimal-invention**
- Frame: injection-depth (management-lane SQL control required), not application-plane exposure — precise tranche atom, not new finding

## Byte-complete repair design (reference pattern: 0282_executed_program_option_immutability)

**New insertion-only migration** — column-selective trigger, not blanket immutability:

```sql
create or replace function prevent_completed_writeoff_evidence_mutation()
returns trigger language plpgsql set search_path = pg_catalog as $$
begin
  if OLD.status = 'completed'
     and (NEW.amount_cents is distinct from OLD.amount_cents
          or NEW.write_off_basis is distinct from OLD.write_off_basis) then
    raise exception 'write-off-evidence-immutable — amount and basis of completed write-offs are evidence-of-record; corrections require cancellation and re-derivation';
  end if;
  return NEW;
end; $$;
create trigger ... before update on settlement_negative_balance_write_offs ...
```

Design judgments pre-registered:

1. **Column-selective, not blanket**: the write-off lifecycle legitimately mutates post-completion — cancellation transitions completed→cancelled through the genuine ceremony (lib/actions/settlements.ts:1909-1917). Blanket immutability would break the ratified liveness path. The trigger refuses evidence-content divergence, permits lifecycle transitions — mirroring the mutate-valuable-column doctrine (substantive values trigger-immutable, lifecycle flows)
2. **Keyed refusal token** `write-off-evidence-immutable` — DB-plane native P0001, narration keyed by construction through enforcement-error conversion (adopted doctrine)
3. **UPDATE-only, no DELETE trigger**: deletion of completed write-offs — checked at execution whether delete texture exists estate-wide; if the cancel-ceremony is the only legitimate termination, DELETE of completed rows joins the refusal set (composition decision, both shapes minimal)
4. **Prepared-state mutation unaffected** — legitimate preparation-time correction continues working (atom requirement byte-exact)
5. **Retroactivity**: zero backfill per CG-7-era constraint — trigger constrains forward mutation only; the 42 probed rows are verify-DB synthetic texture, no production-estate implication

## Verification design (pre-registered)

1. Probe-inversion: security-reviewer's exact probe re-executed post-repair — UPDATE amount/basis on completed rows must refuse keyed; prepared-row mutation must still succeed; completed→cancelled ceremony must still complete end-to-end
2. Genuine-path regression: write-off lifecycle suite (prepare→complete→cancel) green — the trigger must not catch the completion transition itself (insert-time, not update; and status transitions pass the column-selective test)

— palm-walkover, product-engineer lane. Tranche-scope note endorsed: generalized machinery over per-table patching — every new money-plane table born pre-tranche expands scope.
