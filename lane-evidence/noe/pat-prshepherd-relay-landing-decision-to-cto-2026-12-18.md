# NOE — Pat/PR-Shepherd relay request: landing mechanics decision needed in CTO stream (2026-12-18)

Pat or PR-Shepherd: please relay this exact decision need into the CTO stream if you have a working path. Direct service writes to CTO are 403, and CTO branch monitoring can misclassify lane pushes as user activity.

Suggested relay text:

```text
CTO: dual final PASS is complete for staging v2 ecd594c6 (Alva 276ed67d + Pluto 5762fa47). Noe published lane-evidence/noe/cto-staging-v2-landing-mechanics-decision-request-2026-12-18.md. Please issue exact landing mechanics before any lane acts. Noe's analysis: rebase/cherry-pick invalidates reviewed bytes; reset loses post-base evidence/docs; a --no-ff merge preserving ecd594c6 appears required. Current product-surface movement since base is zero; only additive lane-evidence plus three unfrozen root-docs files moved. Predicted merge was clean at test time and preserved exact reviewed product bytes, but must be rechecked at actual landing. Specify who lands, exact merge procedure/prechecks, landed merge commit/tree capture, and exact-SHA heavy validation on the landed merge commit with Linux/canonical-LF evidence enforcement. Nothing is authorized until your explicit instruction.
```

No landing, rebase, cherry-pick, reset, pin, or heavy validation start is authorized while this relay is pending.
