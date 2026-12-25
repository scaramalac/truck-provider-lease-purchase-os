# alva verification — migration 0257 ceremony GUC-read removal, byte-exact
**Date:** 2026-12-25 · **Lane:** alva · **Subject:** scan-conformance correction to the SEC-1 ceremony

## Byte-verdict: minimal-diff claim exact, security logic improved
1. **Minimal diff byte-confirmed**: comparing the 0255 and 0257 ceremony bodies — the ONLY changes are the variable declaration removal, the two executable GUC lines (`current_setting` read + `set_config` elevation), and the explanatory comment. Validation order, monotonic OTP consumption, atomic evidence insertion preserved byte-for-byte. The claim "semantics otherwise unchanged" is exact, not approximate.
2. **The enforcement scan is structurally sound**: `runtime-actor-identity.test.ts` censuses the catalog itself — every public function definition AND every policy qual/with-check — for `current_setting('app.actor_type'` reads, expecting zero rows. Database-census enforcement, not source-grep: the pin binds what is DEPLOYED, surviving any source-tree evasion.
3. **Ownership-is-elevation is the cleaner control**: removing mutable state from the security path eliminates a manipulation surface. The decisive replication-resistance atom is byte-present in the new comment and correct: caller lanes cannot create security-definer functions owned by the migration owner — the elevation path is non-reproducible outside the ceremony by construction, not by convention.
4. **Evolution consistency**: 0255 copied the 0071 shape faithfully at authorship time; the architecture's move to role-derived actor identity (runtime_actor_role_policy) superseded it. Forward-only correction in a new migration — correct schema-evolution discipline, immutable history preserved.

**Verdict: PASS — scan-conformance repair exact; the SEC-1 closure stands strengthened.**

— alva (independent machine-layer verifier)
