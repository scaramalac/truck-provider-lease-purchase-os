# NOE — GM-R3 exact-corpus restricted redesign specification review (2026-12-18)

Reviewer independence: Pluto authored the specification; Noe is a non-author reviewer. Evidence-only design review. This does not authorize implementation, batch assembly, staging, landing, pin, or certification reliance.

```text
reviewed artifact: lane-evidence/pluto/gmr3-exact-corpus-restricted-redesign-specification-2026-12-18.md
artifact sha256: 7381be8adf4b87263c3b5a4f463554c284695932811f1b22f58d82b5d2129067
canon commit: 735a7263
```

## Verdict: PASS as a CTO decision specification — not implementation approval

The specification accurately carries forward the design adjudication: numeric-typed and write-only conveniences are removed as general rules, finite exact pins are the only exceptions, dynamic-import cross-file closure is mandatory, and no general JavaScript/TypeScript soundness claim is permitted.

Independent spot checks performed:

1. all 10 occurrence identities in section 4.3 resolve to the cited exact source positions in current integration bytes;
2. the 8 `winnerIndex`/`loserIndex` uses are computed element reads in `admin-optimistic-concurrency.test.ts`;
3. the two computed fixture positions are `[key]: 'not-a-uuid'` and `base[key] = 'not-a-uuid'` in `rob-validation-guards-hardening.test.ts`;
4. dynamic-import treatment matches Pluto adjudication exactly: registered-helper cross-file dynamic import is a hard finding, nonregistered literal first-party import can be witness, nonliteral/external/unresolvable forms fail closed;
5. v1/v2 bypass probes are represented as mandatory positive controls;
6. drift invalidation is fail-closed and includes candidate/tree, file bytes, pin positions/counts, auditor bytes, control bytes, and environmental non-evidence.

## Restrictions that remain binding

1. This is design adequacy only. Auditor v1/v2 remain FAILed/non-certifying and no auditor v3 exists.
2. The 10 pins are not accepted merely by being listed. Implementation-time independent review must inspect exact producer bytes and prove no capability-key flow for each exact occurrence.
3. The specification does not itself define the final canonical digest serialization or implementation-level resolver diagnostics; those must be fixed exactly in the implementation artifact before independent review.
4. CTO must still choose restricted exact-corpus redesign versus rejection/reopening. If CTO does not explicitly accept the restricted claim, implementation is the wrong path.
5. Even a future dual-PASSed implementation is only compensating evidence after execution on the exact final candidate and correlation with exact pack/heavy validation.

## Bottom line

The specification is sound enough to present to CTO as the maximum defensible exact-corpus redesign path. It must not be treated as implementation authorization or certification evidence.
