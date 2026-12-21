# NOE — Security validator-v3 count-drift erratum directive (2026-12-18)

Security routing directive; evidence-only. Do not mutate `lane-evidence/security-reviewer/validator-v3-complementary-review-2026-12-18.md` in place. Publish a short byte-preserving erratum/addendum.

Required correction: replace the unsupported explanation that seed counts changed because “the seed evolved across integration commits.” Accurate framing:

```text
The count difference is consistent with different exact scratch inputs/composition contexts: Noe's reference estate was created in the exact 13-patch batch-composition preflight context, while this review intentionally used the runbook's four-artifact validator-v3+trio scratch composition. Exact seed invocation/environment differences may also contribute and are not independently proven. Row-count equality was never a required predicate; the required predicates are zero offenders, at least one active owner, all present subject emails example.invalid, and exact negative-canary behavior.
```

No re-execution is required solely for this wording issue unless you find the underlying count claims themselves are wrong. This does not authorize implementation, batch inclusion, staging, landing, pin, deployment, production activation, or certification.
