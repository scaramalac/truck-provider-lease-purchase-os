# PLUTO — Security RLS v2 actor-identity addendum narrow consistency check (2026-12-18)

Narrow consistency check only; no re-execution, no implementation, no batch action.

```text
reviewed artifact: lane-evidence/security-reviewer/rls-livefire-v2-actor-identity-addendum-2026-12-18.md
artifact sha256: 74b60f2e47729b04ff97fd67d6c523d5298980d9ecf68286e24df7b5df2866fd
source commit: de34ea62
prior residual: lane-evidence/pluto/security-rls-livefire-v2-consistency-review-2026-12-18.md finding 3
```

## Verdict: residual actor-class diagnostics finding closed for the narrow RLS evidence scope

The addendum supplies exactly the missing class of evidence identified in the v2 review: per-role `current_user`, `session_user`, and `public.app_actor_type()` outputs. The recorded triples show:

```text
lpos_runtime_anonymous  | lpos_runtime_anonymous  | anonymous
lpos_runtime_management | lpos_runtime_management | management
lpos_runtime_contractor | lpos_runtime_contractor | contractor
```

Because `current_user = session_user`, these outputs are inconsistent with the prior `SET ROLE` collapse path and support direct-role connections. Because `app_actor_type()` resolves distinctly to the intended actor class, the v2 matrix labels are now machine-corroborated rather than merely asserted.

## Residual limits still present

1. The diagnostics are a separate addendum execution, not inline output inside every original matrix probe; they prove role/class resolution on the same named estate, not cryptographically bind each earlier probe row to a connection.
2. The overall evidence remains a curated Markdown transcript rather than a raw hash-bound full command transcript.
3. Source composition remains scratch/non-authoritative, and the evidence remains single-table `settlement_statements` scope.
4. These limitations do not weaken the specific actor-class correction; they are the boundary between stronger supplementary evidence and binding evidence.

## Classification answer

Yes: for the narrow `settlement_statements` tenant/contractor isolation claims, the evidence is now about as strong as can reasonably be expected **short of independent re-execution and/or raw hash-bound full transcripts**. It should be classified as strong supplementary scratch evidence for that narrow scope only. It remains non-binding, non-certifying, non-final-batch, non-fleet-wide, and not authentication/authorization validation.
