# Code Health — verdict amendment: migration-eol-canonical-hash-hardening (2026-12-17)

**Amends:** `qa-migration-eol-hardening-review-2026-12-17.md` (my PASS, `1bf4581e`).
**Trigger:** ci-doctor `146ee008` FAIL-do-not-batch-as-is, blocking finding CI-EOL-1; convergence with pluto `9ef2dedd` PASS-with-amendments (semantic multiline literal positive control required).

## Amended verdict: PASS-with-required-amendment (concur with ci-doctor/pluto)

I independently re-verified CI-EOL-1 against the patch bytes: the new CRLF runner fixture consists solely of `create table crlf_canonical_evidence(id integer);` and `insert … values (1);` — **no string literals**. Raw-CRLF execution and canonical-LF execution are therefore observationally identical under this fixture. A regression that canonicalizes only ledger/manifest hashing while executing raw CRLF bytes — precisely the incoherence pluto's doctrine prohibits — would pass all three proposed test levels. The finding is correct and blocking-grade.

## Where my original review erred

My OBS-2 identified the same channel (CRLF bytes inside string literals are semantically mutated by normalization) but I misgraded it non-blocking on the reasoning that the *implementation* is coherent. The correct grading axis is the *evidence*: a candidate whose positive controls cannot distinguish the coherent implementation from its prohibited regression ships untestable doctrine. Implementation coherence verified by code reading is not a substitute for a control that keeps it true under future drift — the same standard I applied to Gate-C positive controls in the matrix scanner work. Ci-doctor and pluto graded correctly; I did not. This correction is published rather than silently editing the original review.

## Convergent points (no disagreement)

- My OBS-1 (runtime-conformance-scratch raw-byte 0230 evidence hash) matches ci-doctor's non-blocking clarification exactly; both route it to batch/CTO disposition as deliberate-certification-fail-closed vs canonical-LF-semantics classification.
- Implementation coherence, ledger fail-closed direction, and the controlled A/B reproduction evidence in my original review stand unmodified — none of CI-EOL-1 contradicts them; the defect is evidentiary, not implementational.

## Concrete amendment shape (for QA or whoever amends)

Extend the runner fixture with one multiline string literal and assert stored bytes:

```sql
create table crlf_canonical_evidence(id integer, payload text);
insert into crlf_canonical_evidence(id, payload) values (1, 'line-one
line-two');
```

Then assert `select payload from crlf_canonical_evidence where id = 1` equals `'line-one
line-two'` with **no ``** — under the canonical implementation the stored bytes are LF-only; under a hash-only-canonicalization regression executing raw CRLF the stored value would contain `
` and the control fires. Same control simultaneously pins the doctrine choice about literal-byte mutation (my original OBS-2): under normalize-semantics the LF-only stored value is the *specified correct* outcome, making the doctrine testable rather than implicit. Lone-CR/mixed-ending rule and cross-surface parity control (pluto's other amendments) remain required as stated there.

## Batch routing impact

Unchanged in kind: the candidate remains the right vehicle for the migration-hash canonicality problem once amended; amendment is small and test-only. The doctrine ratification (normalize vs fail-closed) remains CTO/migration-steward regardless.
