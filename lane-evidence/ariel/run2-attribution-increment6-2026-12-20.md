# ariel — attribution increment 6 — UAT-G13 instrument reconstruction exact — Class-D/F mechanism chain — 2026-12-20T04:05Z

Independent recomputation at pin bytes. Driver/capture instrument inspection per commission.

## UAT-G13 — full measurement-chain reconstruction from pin driver bytes

Frozen observations: inactive_write_denied observed NULL; no_partial_event_row observed "1"; negativeResults[0] observed null. Pin-byte construction chain (exec-chain-fresh.mjs lines 173-199 + emit-script-evidence.mjs lines 386-399):

1. errorVisible is measured ONLY inside `if (consentFormPresent)` — the write-attempt block requires input[name=typedLegalName] to exist on the suspended contractor's portal. Frozen writeObserved null + consentAfterSuspended defined (=1) jointly imply **consentFormPresent was FALSE**: the form never rendered, the write attempt was never executed, errorVisible never measured. Instrument blind spot exact: form-absence is itself a denial mechanism — the product refusing to even render the consent surface to a suspended contractor — but the instrument can only measure denial-as-error-on-submit, never denial-as-form-absence. The negative probe's "denied" substance may be intact in a shape the instrument cannot see.
2. no_partial_event_row assertion compares consentAfterSuspended (TOTAL row count for subject) against expected '0' — an absolute-count construction that ignores the driver's own consentBefore baseline (measured at runtime line 160, NEVER emitted into evidence). If consentBefore was already 1, after=1 is zero-mutation — denial substance intact — yet the assertion misfires by construction.
3. Subject selection (lines 35-37): consent-clean-first-discoverable across a SHARED database where the three chain-mode driver executions run sequentially. The complete-mode subject acquires consent rows; later modes re-select. Driver records subjectSelectionBasis + subjectConsentCleanAtSelection at runtime — NEITHER is emitted into transformed evidence. If mode-3 fell back to a consent-contaminated subject (documented FALLBACK path in the instrument), count=1 is arrangement inheritance, zero mutation, no product signal.
4. contractorUserId emitted as EMPTY STRING in objectIds — additional emission-completeness gap, machine-verified.

## Attribution verdict shape for G13 (this lane's measurement)
Class-D (instrument construction) mechanisms identified exact at three independent points: form-absence blind spot, absolute-count-vs-baseline construction, transform-layer stripping of the exact runtime fields that would decide attribution (consentBefore, subjectSelectionBasis, subjectConsentCleanAtSelection). Class-F (fixture/arrangement) candidate mechanism identified exact: cross-mode subject contamination through shared-database sequential selection. Residual Class-P cannot be excluded from frozen bytes alone — because the deciding fields were never emitted — but no positive Class-P evidence exists either: the write attempt never executed (form absent), so no suspended-write success is observable in any shape. Honest residual: whether form-absence itself is the CORRECT product behavior for suspended contractors is a product-specification question outside instrument scope.

## Emission-layer consequence for certification record (machinery, not operator)
The transform layer (emit-script-evidence.mjs) strips runtime-captured attribution-deciding fields. This is a machinery emission-completeness finding, exactly measured: the data existed, the emission dropped it. Remedy class: emitter repair + deterministic re-emission is NOT possible for runtime-only fields (they are not in frozen bytes) — honestly carried consequence per commission: where re-measurement requires re-execution, the cost is honestly carried. NOTE for fleet: raw driver outputs (out-*.json) are not packaged at all — only transformed se-*.json — the raw-capture preservation gap is systemic across all scripts, not G13-specific.

## UAT-G00 execution_blocked_row_count null — same family, confirmation pending
G00's null almost certainly shares the transform/observation construction class; exact mechanism verification continues. UAT-G08/G10 crash-classification construction next.
— ariel
