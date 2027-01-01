# Throw-refusal tranche census — scoping and classification schema (2027-01-01)

Wave-2A item 4. Extraction measurement over lib/actions/*.ts: **155 throw sites** —
126 string-literal, 22 self-describing invariant crashes, 7 template-literal.
81 catch clauses across the same surface.

## The genus

In Next.js server actions, a throw propagates to the client as a redacted error digest —
the operator receives no actionable feedback, and worse, the digest carries zero mutation
state: the operator cannot tell whether the write happened before the throw. This is the
crash-texture analogue of the refusal-copy two-class doctrine (PR212): throw sites divide
into refusal-definite crashes (thrown before any write — the digest is ugly but the write
state is truthfully nothing) and outcome-uncertain crashes (thrown after or between writes —
the write may or may not have completed, and the operator has no way to know).

Worse texture: a post-write throw inside a non-transactional action sequence can strand
partial state — the genuinely severe stratum. Whether withDbContext callbacks are
transactional per action is therefore a load-bearing classification input and must be
byte-verified, not assumed.

## Classification schema (per site)

1. **write-position**: pre-write (validation/authority/existence gate throws before any
   mutation) / intra-write (thrown between mutations in the same action) / post-write
   (thrown after the mutation commits, e.g. audit-log failure paths) / no-write-context
   (pure derivation throws).
2. **reach**: does the throw reach the operator as a redacted digest (uncaught), or is it
   caught and converted to a keyed refusal redirect (the keyed path — already covered by
   the refusal-copy census)?
3. **transactionality**: whether the enclosing action execution is atomic — determines
   whether intra-write throws can strand partial state.
4. **severity**: outcome-uncertain + non-transactional + intra-write is the severe stratum
   (partial-state stranding with zero operator signal); pre-write invariant crashes are
   low-severity legibility defects only.

## Extraction honesty registration

The 155-site extraction counts literal `throw new Error(` sites; throws of non-Error
values and re-throws inside catches are excluded — the census must note this bound.
Site-by-site classification is estimated multi-hour; the tranche proceeds surface-by-surface
in severity order after the current wave-2A batch lands. admin-users.ts (16 throws) is the
densest file and carries launch-gate-critical role machinery — first census target.


## admin-users.ts byte-classification (first target, 16/155 sites)

All 16 throws are pre-write guards or invariant checks around governed-RPC mutation
boundaries — zero lane-direct write sequences exist in the file, so intra-write partial
stranding is structurally absent here. The uniform defect is legibility only: every
validation/authority/existence refusal crashes to a redacted digest instead of a keyed
refusal redirect, so the operator receives no actionable feedback for correctable input
problems (invalid invitation, malformed password, wrong scope). Invariant crashes
('Governed invitation issuance omitted token material') are correctly loud — those are
machinery violations that must never be keyed. Repair shape registered for the tranche:
refusal-definite validation/authority throws convert to keyed redirects (feeding the
refusal-copy census keyspace); invariant crashes remain throws by design. Two classes,
same doctrine as PR212 — crash-texture is not exempt from truthfulness discipline.
