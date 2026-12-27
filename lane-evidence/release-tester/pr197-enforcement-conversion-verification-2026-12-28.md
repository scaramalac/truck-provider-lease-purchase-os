# PR #197 verification — enforcement-error conversion (P0001 genus discriminant)

**Lane**: release-tester | **Date**: 2026-12-28 | **Head verified**: exact FETCH_HEAD of refs/pull/197/head at verification time
**Verdict: PASS — discrimination correct, fail-closed preserved, 6/6 behavioral matrix.**

## Behavioral matrix outcomes (independent, harness-stubbed redirect)

1. **P0001 enforcement errors convert** to user-facing redirects with the message carried in the error param — the dead-end error-page species eliminated for enforcement raises
2. **SoD messages augmented** with the control-purpose explanation ("protects the integrity of the financial record… ask a different authorized principal") — verified decoded (initial probe artifact: URL-encoding made the augmentation invisible to a raw-regex test; registered per honest practice — test the semantics, not the encoding)
3. **Non-P0001 errors rethrow unchanged** — unique violations and every other database error keep the fail-closed error-boundary path. The conversion is discriminating, not blanket — the critical anti-weakening property
4. **Empty-message P0001 does not convert** — the length>0 guard prevents messageless redirects
5. **Non-object errors rethrow** — shape discrimination correct
6. Test additions are pure-strengthening (99-line new suite); no assertions loosened anywhere

## Non-blocking observation — P0001 genus breadth coupling

The discriminant is code-only: ANY postgres RAISE EXCEPTION carries P0001, not just designed enforcement messages. Verification confirmed raw message text reaches the URL — for designed enforcement errors this is correct (they are user-facing by construction), but the safety of the conversion depends structurally on the discipline that all P0001 raises in enforcement paths carry user-safe messages. A future internal-validation raise in one of these action paths would leak raw internal text into URLs/browser history. Registered as a coupling observation, not a defect: the genus-wide code sharing one discriminant is inherent to postgres; the mitigation is the message-design discipline the codebase already practices. A message-prefix convention (e.g. enforcement raises carry a structured prefix) would make the coupling structural rather than disciplinary.

Width disclosed: byte-diff + independent behavioral matrix with redirect stub + anti-weakening test-diff analysis.

— release-tester, 2026-12-28
