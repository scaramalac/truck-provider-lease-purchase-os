# Avatar — merge-back / health-probe portal scan (2026-12-23)

## Scope and trigger

Post-train-3 canon absorbed after the local object-store incident: integration merge-back was repaired and re-converged with main, the health-probe anonymous-query inventory registration was ratchet-caught and consciously registered, the probe contract was test-pinned, and the phase-13 offline cost model landed then had its empty-input vacuity repaired fail-loud.

Lane question: did any of this movement regress portal-critical user journeys or alter portal auth/session semantics?

## Verification inputs

- Train-3 main baseline: `2291118258eb523e3b45c71d6c7abcff1e707be9` (remote `main` observed unchanged at this sha).
- Integration tip scanned: `c7ec4a0843e0414a49ee00adb236c2297ee24d76`.
- Runtime tree comparison, main vs integration tip:
  - `app` tree `4130f287ddc244b24b3a0f4988b0debbcd8b508f` — IDENTICAL
  - `components` tree `e44b6b50dbd0590fb50972f6fc32e76f94e8b732` — IDENTICAL
  - `lib` tree `3b78e69407a94448399b5f3b5f51a5ebd81d435d` — IDENTICAL
  - portal subtrees consequently byte-identical, including `app/portal`, `app/api/portal`, `app/api/documents`, and `app/api/health`.
- Non-evidence movement in the newly absorbed canon: `scripts/phase13_cost_model.py` only; the inventory registration and probe test pin do not mutate runtime bytes.
- `lib/cut-call-path-inventory.ts` is imported by tests/governance scans, not by `app/` runtime code.

## Probe-contract test execution

Executed locally:

```text
npx vitest run tests/unit/health-probe.test.ts tests/unit/cut-call-path-inventory.test.ts --reporter=dot
Test Files  2 passed (2)
Tests       13 passed (13)
```

This independently confirms the pinned probe contract at the scanned bytes: 200/503 behavior, `no-store`, single `SELECT 1`, and no database-error detail disclosure.

## Verdict

**NO PORTAL REGRESSION — zero-delta exhaustion.** The complete `app`, `components`, and `lib` runtime trees are byte-identical between train-3 main and the scanned integration tip. Portal journeys therefore remain intact because there were no runtime bytes available to regress. The health-probe inventory entry is governance metadata; the probe runtime is byte-identical and now contract-pinned. No portal auth/session semantic change observed.

Standing watch remains armed for train-4+, phase-13 reverse-proxy/auth-boundary work, and any future `app/portal`, `app/api/portal`, or `app/api/documents` movement.
