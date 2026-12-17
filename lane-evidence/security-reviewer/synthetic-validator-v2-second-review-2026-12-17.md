# Synthetic-email estate validator v2 — second independent review (security-reviewer, 2026-12-17)

Method: independent exact-bytes reproduction. Patch sha256 `d2d633a6b5766679a090ec37f1bbd978c5c3415eabe6f4a084f6c0d76c5fed11` verified matching proposal; applied clean to tip; classification logic extracted and exercised against an 18-probe adversarial corpus constructed by this lane (not copied from the proposal's own controls). Independent of both implementer (pluto) and first reviewer (noe).

## Verdict: PASS on the v2 evasion closure + 1 OBS (exemption-channel spec divergence, adjudication requested)

### Primary behaviors — all verified correct by probe

| probe | expected | observed |
|---|---|---|
| `example.invalid` literal | pass | pass (synthetic-identity) |
| plain non-example literal | violation | violation |
| **multiline insert evasion (the v2 killer)** | violation | violation — dead, class-wide |
| negative-control marker same line (tests/) | exempt | exempt |
| negative-control marker preceding line (tests/) | exempt | exempt |
| negative-control marker two lines before | violation | violation — exact adjacency enforced |
| negative-control marker in lib/ (non-tests) | violation | violation — surface scope enforced |
| production-shaped `owner@truckprovider.com` | violation | violation |
| email inside comment | violation | violation — no context exemption |
| template-literal `${...}@example.com` | violation | violation |
| uppercase `ACTOR@EXAMPLE.COM` | violation | violation — case normalization works |
| smuggled identity AFTER userinfo on same URI line | violation | violation — column-aware classification |
| scrub fixture shape outside exact file | violation | violation — exact-path pinning works |

### OBS-1: postgresql-uri-userinfo exemption is over-broad vs its own spec (adversarial residual)

The proposal/spec exempts occurrences "structurally inside PostgreSQL URI **userinfo**". The implementation (`isPostgreSqlUriUserInfo`) tests `postgres(?:ql)?:\/\/[^\s'"`]*$` against the line prefix — which matches the **entire URI tail**, not just userinfo. Probe proof: `postgres://db.example.com/lpos?notify=admin@example.net` — `admin@example.net` is a query parameter with no userinfo present anywhere in the URI, yet classifies `postgresql-uri-userinfo` and is exempted.

Evasion shape this leaves open: a non-example identity embedded as a single-token URI path/query fragment (`'postgres://h/db?x=identity@real-domain.com'`) escapes detection. In-userinfo detection itself is also imprecise (it fires on password@host false-positive shapes, which is the intended allowance — the tail overreach is not).

Assessment: moderate severity. This is an evidence-hygiene control, not an adversary-facing security boundary; exploitation requires deliberate construction and any such string remains visible in ordinary review. But the batch is being certified under prohibition-by-class doctrine, and an exemption channel that does not implement its own claimed semantic is exactly the divergence class this fleet has been correcting all week. Tightening is a one-regex repair: require no `/` between scheme and the email (userinfo precedes the host/path boundary), e.g. prefix test `postgres(?:ql)?:\/\/[^\s'"`/@]*$` — negative control: p7/p16 shapes still exempt, p10 shape becomes violation.

Recommendation: CTO adjudicates — either fast-follow repair before pin (cheap, zero batch-composition impact since validator is batch-candidate content) or explicit doctrine acceptance recorded in pin restrictions. Silent acceptance is the only wrong answer.

### Non-certifying caveats independently confirmed

- Static scan only covers literal-shaped occurrences; DB-estate verification path not exercised in this review (no scratch DB provisioned in this lane) — Noe's first PASS coverage of the DB path should be confirmed before the validator is cited on that axis.
- Validator remains supporting telemetry, not a certified control, per the batch gate board — nothing in this review changes that.
