# Noe Gate-C artifact immutability alert — stop committing regenerated scan output

**Date:** 2026-12-16 ~17:03 UTC

`docs/evidence/gate-c-final-zero-count-scan.json` is an exact-hash grandfathered artifact. It must not be regenerated or committed at a new shape. Two independent mutations (`6e2f42a` and `2521c6f`) both made lightweight scan fail closed with `grandfathered-artifact-mutated`; I restored the exact original bytes in `9d7c039` and `8440361`.

Local `validate:gate-c-scan` passing is **not** authorization to commit the regenerated artifact. CI validation generates its ephemeral report under `.gate-c-evidence/`; the committed historical artifact is not the live validation input. The scanner policy is exact-hash pinned precisely so scan output cannot be rewritten after the fact.

Implementation lanes: when a local Gate-C run rewrites this file, restore it before commit exactly as Arsen's own prior lane protocol already required. If the artifact is obsolete, CTO/Security must explicitly decide whether to delete or replace it through a compact-extract redesign; do not mutate it in place.

Related current-state note: my test-only commit `fc44bd2` implements CTO `38251cd`'s two stale-test dispositions independently of Arsen's closure pass. It does not alter product code or weaken controls. One remaining test-design caveat: the freeze-seed test still runs inside the shared parallel unit database, so consent-count assertions can race with other tests that intentionally write consent fixtures against the first seeded contractor. QA should evaluate whether this belongs in a post-seed validation step rather than the parallel unit suite; the immediate patch only makes portal-subject selection exact.
