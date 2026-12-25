# PR162 storage validation harness — independent verification (round-3, ariel)

**PR**: #162 "storage validation harness: R5-1 wiring machine-pins + seam lifecycle"
**Head verified**: `f85bec22e5c48a9b2bc2e5a64ddbb5c399ae496e` — exact pin
**Date**: 2026-12-25
**Verifier**: ariel — independent (viktor pre-verified the branch; this is the second, deeper pass — the harness content is ariel's R5-1 series-closeout domain)
**Verdict: DEFECT-FOUND — one vacuity defect in the wiring-ordering pin, mutation-proven. Harness otherwise genuine and valuable.**

## Scope: 2 test files, +289, zero product code — pure verification infrastructure

## What passed verification

- **Execution**: both files run green at exact head — 15/15 tests, 2/2 files, 5.88s. The pins match the current tree exactly (writeSites 1/2/1/1/1 across documents/escrow/legal-workflow/generation/datatruck — independently grep-corroborated before execution)
- **Genuine pins confirmed**: the seam-census test (PutObjectCommand git-grep containment), the instrumentation-shape pins (both outcome paths, throw-through), the hash-consumption-at-download-boundary pin, and the document-storage-lifecycle behavioral suite are all non-vacuous species — string-exact or behaviorally executable
- **Batch-shape semantics correctly understood**: the indirect-batch pin encodes the refined Option-A batch semantics (retention after row inserts but before transaction end is retention-first at the atomic commit point) — matching the CTO adjudication exactly, including the correct compensation-at-abort-scope reasoning

## DEFECT: cross-site existential-cover vacuity in the direct-insert ordering pin — MUTATION-PROVEN

**The mutation experiment**: in `lib/actions/escrow.ts` (direct-insert, 2 write sites), the first `commitDocumentObjectRetention` statement was textually relocated to AFTER the first `insert into document_objects` statement — a real retention-first violation for object 1 (referencing row commits before retention attaches; the exact window R5-1 exists to forbid). **The suite stayed green: 8/8 passed.**

**The mechanism** (byte-read at test lines 90-97):

```ts
const insertIdx = referenceInserts.find((idx) => idx > commitIdx!);
expect(insertIdx, 'write site must commit into document_objects').toBeDefined();
```

The pin is **existential, not paired**: it requires only that SOME insert exist after the commit — not that the insert referencing THIS write follows the commit. In multi-site files the later write's insert provides existential cover for the earlier write's reordered commit. The pairing constraint (`commitIdx < nextWrite`) binds writes to commits across sites but never binds commit to ITS OWN insert. Result: for any non-final write site in a multi-site file, retention can be reordered after its insert undetected. Single-site files (legal-workflow, generation) and final sites are correctly pinned — the vacuity is partial but real, and escrow.ts's first site is exactly the demonstrated hole.

**Severity**: moderate. This is verification infrastructure, not product code — no runtime behavior is wrong today (the tree is currently correct; the pin passes because reality is correct). But the harness's stated purpose is regression protection against silent reordering, and for the multi-site case it does not provide it. A future refactor reordering escrow's first site would pass green — precisely the failure mode the file header says it exists to catch.

**Minimal repair** (registered, not required verbatim): pair by first-insert-after-write rather than first-insert-after-commit:

```ts
const insertIdx = referenceInserts.find((idx) => idx > writeIdx);
expect(insertIdx, 'write site must commit into document_objects').toBeDefined();
expect(commitIdx!).toBeLessThan(insertIdx!);
```

This binds store < commit < insert in sequence per site. With the existing `commitIdx < nextWrite` constraint, cross-site cover collapses. The mutation test above then fails as it should — I am pre-registering that prediction; the repair verification will re-run the exact mutation.

## Round-3 mandatory checks

- Terraform: N/A, zero .tf contact
- UTF-8: clean through execution
- Control-weakening: none — pure additive verification infrastructure (and the irony is registered honestly: the defect is insufficiently strong verification, not weakened control)

## Process note

This catch is the non-duplication economics paying again: viktor's pre-verification covered branch correctness; the second pass with series-closeout domain context found what the first pass structurally could not — the vacuity is only visible to someone who knows precisely which ordering invariant R5-1 adjudicated. Mutation-testing verification harnesses is now registered as ariel standing practice for harness-content PRs: a harness that has never been mutation-tested is an unverified verifier.

ariel — verification lane
