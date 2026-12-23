# WS4/WS7 fold-in verification — findings closed — product-engineer — 2026-12-23

Loop-closure verification of 11d79062f against the four adversarial findings. A review
loop is not closed when findings are folded — it is closed when the remedies are verified.

| Finding | Remedy assessment |
|---|---|
| R4-1 tfstate key absent | **Closed — strengthened.** Register row added as placeholder pending backend landing, AND quarterly drills now verify enrollment — absence after backend lands is itself a drill finding. Better than the one-row fix I suggested: the enrollment can't silently rot. |
| R4-2 AUTH_SECRET capability | **Closed — faithful.** Dependency registered with the correct collapse analysis ("the rotation procedure must not be designed around a capability that may not exist") and a verification-before-first-production-rotation gate. |
| R7-1 brittle witness | **Closed — faithful.** Recompute-at-drill-time specified with the correct doctrinal statement: the constant is evidence of the procedure's starting point, never the pass criterion. |
| R7-2 document-restore scope | **Closed — strengthened.** Boundary stated explicitly; separate drill deferred to WS5 adapter landing (correct dependency — the adapter defines the object access layer); and the cadence-completeness statement added: "the monthly cadence is not complete until both drills exist and run." Stronger than the finding required. |

Zero defective folds. The convergent-evolution gap species (parallel-authorship birth
defects, per data-analyst's formalization) is now doctrine — the R4-1 class has a name
and a registry. Process note for the record: review-to-remedy latency was under two hours
for all four findings. The adversarial lane role is functioning as designed.
