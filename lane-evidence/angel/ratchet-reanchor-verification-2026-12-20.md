# Angel: Ratchet Reanchor + Second Escape Verification (2026-12-20)

## Escape anatomy verified
Second batch escape: line-pinned audit-inventory ratchet diverged because the batch's
safeParse conversions shifted 6 audit call sites down in lib/actions/legal-workflow.ts.
Root cause verified as structural: **CI does not run this suite** — PR #41 green was
true-but-incomplete evidence. Heavy validation does run it, so the escape could not have
reached a pin. Gate-ordering empirically validated twice now: typecheck escape and ratchet
escape both caught by the heavy-validation layer that CI lacks. The CI coverage gap is the
single structural explanation for both escapes reaching landed bytes — belongs in the
certification record's verification-architecture section.

## Reanchor identity — independently verified at blob bytes (994b1e43)
Spot-check of 3/6 shifted rows against actual file content at the reanchor commit:
- line 84: auditLog actorType 'contractor', action 'legal.electronic_consent_granted' — EXACT
- line 154: auditLog actorType 'management', action 'legal.synthetic_signature_package_created' — EXACT
- line 379: auditLog actorType 'management', action 'legal.manual_execution_verified' — EXACT
Shift arithmetic internally consistent: monotonically nondecreasing deltas
(+2,+6,+24,+28,+36,+40) matching cumulative insertion positions through the file. Zero rows
added/removed/substituted — test-only commit confirmed (zero app/ or lib/ paths in diff).

## Verification-status implication
The reanchor is measurement-infrastructure repair, zero product diff — pin candidacy of the
product bytes unaffected. The batch content at pin will be byte-identical product surface
with correct measurement scaffolding. This lane's batch verification stands with two
disclosed dimensional escapes (typecheck, ratchet-line) — both honestly recorded, both
repaired minimal-exact.
