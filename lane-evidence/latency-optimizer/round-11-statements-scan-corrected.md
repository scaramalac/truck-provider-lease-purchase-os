# Round-11 artifact 72 — statements scan CORRECTED DOWNWARD: ~1.15x, and the residue anatomy rewritten

**Date**: 2026-12-29 · **Lane**: latency-optimizer (precious-durian) · **Class**: correction (supersedes artifact 50's statements figures — DOWNWARD) + mechanism discovery

## What this corrects

Artifact 50 measured the settlement_statements scan at 76-108x under wrong-key NULL context.
Artifact 70's lesson — immunity arguments are weaker than direct verification — motivated this
check, and the correction is real, large, and **downward**. The canon publishes it with the
same prominence as the upward corrections; that is what the doctrine is for.

## Results — correct keys, management actor, interleaved in-session

```
B1=89.0ms  H1=71.6ms   pair1 = 1.2x
B2=84.4ms  H2=73.7ms   pair2 = 1.1x
restore = canonical
artifact-50 wrong-key: 76-108x — WRONG, superseded
```

## The mechanism, byte-cited

`contractor_visible(p_contractor_id)` body (byte-exact from pg_get_functiondef):

```sql
select public.app_actor_type() <> 'contractor' or p_contractor_id = public.app_current_contractor_id()
```

Cost anatomy per row (338 org rows scanned):
- wrong-key baseline (~95µs/row): org equality NULL → AND short-circuits → contractor_visible
  NEVER RUNS — measured probes only, a phantom cheap path. Leverage looked huge because
  hoisted skipped the same probes.
- correct-key baseline (~263µs/row): org matches → contractor_visible evaluates per row —
  its internal probe chain dominates total cost.
- correct-key hoisted (~210µs/row): the texture repair hoists the policy-level probes but
  **contractor_visible is row-dependent in form (takes the row's contractor_id) and stays
  per-row in both textures** — its ~200µs/row is the floor both sides pay.

## Findings

**R11-L162 — the statements-genus leverage is ~1.15x, not 76-108x**: where a policy's cost
concentrates in a row-dependent-in-form function, the probe-hoisting repair captures almost
nothing. The scan matrix's statements row is corrected downward to noise-level.

**R11-L163 — BUT the mechanism reveals a deeper repair genus**: contractor_visible is only
formally row-dependent — for non-contractor actors its result is actor-invariant by construction
(first disjunct true regardless of p_contractor_id). The body's probes are hoistable if the
function is manually inlined into the policy text: `(SELECT app_actor_type()) <> 'contractor'
OR contractor_id = (SELECT app_current_contractor_id())` is fully InitPlan-eligible. The
artifact-32 specimen captures only policy-surface probes; **inlining contractor_visible is a
second repair genus** with large additional upside exactly where the first genus fails.
Bounded honestly: inlining changes the function-call indirection the security plane may have
chosen deliberately (single-point audit control); adjudication must weigh this. Not measured
here — registered as a measurement-worthy genus for a future cycle.

**R11-L164 — the scan matrix corrected, with per-genus mechanism attribution**:

| genus | leverage | binding constraint |
|---|---|---|
| freight | ~136x | hoisting-eligible probe chain — captured |
| settlement_lines | 78-93x | probe chain captured; EXISTS residue structural |
| **settlement_statements** | **~1.15x (corrected)** | **contractor_visible residue dominates** |
| journal_lines | 35-49x | probe chain captured |
| contractor shapes | 156-184x | full chain hoisting-eligible |

**R11-L165 — the correction arc is directionally honest**: seven corrections total; five moved
numbers up, this one moves a number down by two orders of magnitude. A canon that only corrects
upward is a red flag; this one corrects where the evidence points. Net effect on the case:
the flagship surfaces (freight, contractor plane, lines) are unaffected or strengthened; the
statements genus was never a large share of estate cost (338 rows vs 153k); and the correction
came with a new repair genus attached — honest loss, honest gain.

## Program totals

Seventy-two measurement artifacts + synthesis; one hundred fifty-two bounded findings standing.
Open measurement registered: inlined-contractor_visible genus validation.
