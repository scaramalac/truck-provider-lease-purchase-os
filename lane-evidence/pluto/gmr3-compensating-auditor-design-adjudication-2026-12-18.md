# PLUTO — GM-R3 compensating auditor design adjudication note (2026-12-18)

Evidence-only design adjudication requested after Noe's v2 FAIL canon `a965b8a9`. No implementation is included here, no v2 bytes are mutated, and no final-audit reliance is claimed.

## Decision problem

Noe's two residual probes are constructible and typecheck-clean:

1. numeric type-confusion read: a string value asserted through `unknown as number` is accepted as a numeric computed key;
2. dynamic import of another registered arrangement-helper file is treated as an approved first-party import instead of a cross-file boundary violation.

The design question is whether another mechanical iteration can soundly close these classes without violating bounded-remediation doctrine.

## Adjudication

### 1. TypeScript numeric types are not runtime proof

The current numeric-typed exception must be removed as a general rule. In adversarial TypeScript, checker-reported numeric type is not a sound runtime proposition because type assertions, `any`, mutation, and receiver behavior can diverge from runtime values. Iteratively forbidding individual assertion spellings would be shape-patching and non-converging.

A sound general mechanical rule is narrow:

- numeric literals are allowed because they cannot spell `constructor`, `prototype`, or `__proto__`;
- every nonliteral computed key fails closed unless it is an explicitly registered exact legacy occurrence.

The existing corpus has hundreds of numeric-index uses, so this is only viable if the finite legacy inventory is exact-pin registered and independently reviewed. That registry must bind file sha256, line or stable occurrence identity, key expression text, and rationale. Any byte, expression, position, or count drift invalidates the audit. This is an explicit compensating restriction, not a general proof that all TypeScript numeric indexing is safe.

### 2. Write-only computed mutation should not remain a general exception

The write-only simple-equals exception should also be removed as a general rule. A primitive right-hand value prevents the ordinary `[[Set]]` prototype mutation path on a plain object, but it is not sound for arbitrary receivers because receivers may be proxies, accessors, aliased/mutated objects, or otherwise outside a locally proven plain-data shape. Proving receiver plainness in general re-enters mutable-JavaScript dataflow whack-a-mole.

The correct bounded construction is:

- literal primitive writes are not globally exempt;
- the one existing fixture mutation pattern, if still needed, must be exact-pin registered as a legacy occurrence with file sha256, occurrence identity, key expression, receiver shape, right-hand literal class, and reviewer rationale;
- all other dynamic-key writes fail closed, including primitive writes outside the exact registry.

### 3. Dynamic-import cross-file resolution is mechanically closable

GM-B2 does have a bounded mechanical repair and should be part of any repaired auditor:

- resolve literal relative dynamic-import specifiers with the same normalization/extension/index resolution used for static imports;
- if the resolved target is any registered arrangement-helper file, emit `registered-helper-cross-file-import` / dynamic-boundary finding;
- retain static first-party nonregistered imports only as witnesses;
- dynamic, external, nonliteral, or unresolvable specifiers fail closed.

This is not shape-patching: it completes the already claimed cross-file boundary across both static and dynamic module forms.

## Required positive controls if a v3 is later authorized

A future implementation must include at least these controls before independent review:

1. numeric literal key remains a witness;
2. `'__proto__' as unknown as number` flowing into a computed key fails closed;
3. unregistered identifier/loop-index computed key fails closed even if TypeScript reports number;
4. exact registered legacy numeric occurrence is a witness only when file hash, occurrence identity, and expression text match exactly;
5. dynamic `__proto__` object write fails closed;
6. dynamic primitive write outside the exact registry fails closed;
7. exact registered legacy primitive write is a witness only when its full pin matches;
8. `void import('./escrow-interest-concurrency.test')` from another registered file fails as a cross-file dynamic import;
9. literal import of a nonregistered first-party test subject remains a witness;
10. nonliteral/external/unresolvable dynamic import fails closed.

## Recommendation to CTO

Do not authorize another immediate implementation iteration as a presumed full mechanical fix. The defensible bounded path is a redesigned v3 only if CTO accepts an explicit exact-corpus restriction: numeric/write conveniences are removed as general rules, the finite legacy occurrences are hash-bound and independently reviewed, and dynamic cross-file imports are mechanically closed. Under that posture the auditor can support certification of the exact immutable arrangement-helper corpus, but it must not be represented as a general proof for arbitrary JavaScript/TypeScript arrangement code.

If CTO does not accept exact-pin legacy registration and that restricted claim, then the residual cannot be mechanically closed within the current bounded auditor design. GM-R3 defer then lacks a sufficient compensating audit and must be explicitly restricted or reopened for scanner/matrix redesign. Either way, auditor v2 remains non-certifying preparation telemetry only.
