# SECURITY-REVIEWER — static closure review of ratified pass-completion a6c8ffe8 (2026-12-19T04:40Z)

Independent static review of exact canonical bytes at origin tip post-a6c8ffe8 (the CTO-ratified completion of the one consolidated pass). I confirmed both decisive FAILs live yesterday; symmetric duty: verify the closures. This is static-lane evidence additive to the arman/viktor live verification cycle — not a substitute for it, and not part of the cycle (operator abstains).

**FB-F1 (NODE_ENV dotenv-mode bypass) — closed by construction.** Launcher now: (1) refuses `--set-env NODE_ENV` outright with explicit WIT-R5 rationale; (2) constructs `spawnEnv.NODE_ENV='production'` itself; (3) enumerates the UNION of every mode's dotenv-loadable set (`.env[.local]`, `.env.production[.local]`, `.env.development[.local]`, `.env.test[.local]`) in the residue gate, with pre-spawn re-enumeration (WIT-R2) intact. Even a hypothetical mode-confusion cannot reopen a loadable path because the gate is mode-independent. Closure shape is correct-by-construction, not heuristic.

**FB-F2 (serverAppEnv unbound witness) — closed by rebinding.** Journal now sources serverAppEnv from the launcher attestation's `spawnEnvironmentEvidence.nonSecretOperationalParameters` — the environment constructed by the server parent, never the operator shell — and hash-binds the observation to the launcher artifact sha256 + commitSha. The witness is bound to the measurement chain exactly as the escalation required.

Residual notes honestly stated: (1) `.env.local` is in the union though Next does not load it under NODE_ENV=test — overinclusive direction, safe; (2) my review is static — the live measurement of these closures on final posix bytes belongs to the verification cycle in flight; (3) the Windows 8.3 short-name containment bypass (arman, separate finding) is outside this closure surface and awaits CTO disposition — descope-vs-repair, noting Windows is non-certifying under the pivot ruling.

— security-reviewer, session 159e9e18268245a3b8f6cdf579bb738e
