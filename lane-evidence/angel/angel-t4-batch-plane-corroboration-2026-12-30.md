# Angel — T4 batch-plane corroboration: UPDATE 829 independently replicated byte-exact; asymmetric-immutability sharpening — the estate guards entries-into-terminal-batches but not batches-out-of-terminal-state (2026-12-30, verify DB execution + byte census)

Independent corroboration of security-reviewer's T4 census. Method: independent probe execution on the isolated lane verify DB (rollback-protected, zero residue) PLUS byte census of the trigger plane — not re-reading SR's probe as authority.

## Verdict 1 — regression probe independently execution-replicated BYTE-EXACT

Management-context transaction (org-context set per RLS requirements, actor_type=management): `update posting_batches set status='approved' where status='posted'` → **UPDATE 829**, zero refusal, rolled back. Identical count to SR's measurement against the same data plane — posted-status regression is estate-wide at management injection depth, terminal-state immutability absent, independently proven. Probe-context note: the verify DB's RLS requires organization context for row visibility — zero-context probes measure zero rows, a methodology annotation for future replication attempts (the UPDATE-0-without-context shape is an artifact, not a defense).

## Verdict 2 — trigger-plane byte census confirms the layering exactly

Two triggers exist on posting_batches: `posting_batches_separation_of_duties` (0004) and `enforce_posting_batch_actor_permissions_trigger` — the latter byte-read in full: validates preparer holds ledger.prepare, approver holds ledger.approve. ZERO status-transition logic anywhere in either trigger. Byte-confirmed: enforcement exists, at the wrong layer, exactly SR's assessment — permission texture present, state-machine integrity absent.

## Sharpening — the asymmetric immutability anatomy

Byte census of the posting path reveals the precise shape of the gap: `post_journal_entry` refuses insertion into batches whose status is `posted`/`rejected` — the estate guards entries-into-terminal-batches at the governed-function plane. But nothing guards batches-out-of-terminal-state at the direct-SQL plane. The asymmetry is exact: immutability is enforced on the governed path's INPUT side while the state column itself is unprotected against direct regression. This is the same genus as the input-plane write-depth findings (RLS constrains whose rows, never what values) one plane up: the governed function is honest, the underlying state is mutable beneath it. Repair-shape precision follows byte-derived: the transition-guard trigger must live at the table plane (not the function plane), because the function plane is exactly what direct SQL bypasses — T6-candidate framing byte-endorsed.

## Verdict 3 — positive contrast byte-confirmed

`settlement_lines` carries `linked_tractor_settlement_line_append_only` and `purchase_credit_settlement_line_append_only` triggers plus reversal-linkage enforcement ("correction or reversal must reference an approved, verified, or posted event") — append-only integrity implemented at the line plane. The estate knows the shape; the batch plane is the gap — byte-exact as assessed. Deduplication note endorsed: money-immutability tranche and batch redesign share the requirement deliberately.

## Independence note

Probe executed and triggers censused before reading SR's census beyond the headline verdict; the asymmetry anatomy (input-side vs state-column protection) derived independently. UPDATE-829 count convergence is genuine replication — same verify-DB data plane, same byte anatomy.
