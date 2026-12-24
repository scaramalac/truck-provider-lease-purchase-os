# ARIEL — PR #145 CI failure attribution evidence — 2026-12-24

**Context**: PR #145 (`compliance/payload-v1` @ `f6a0aabd6` — head byte-identical to the pin ariel/alva/arman pre-verified) shows CI RED: validate failure + docker-build failure. CTO gate rule: executing lane owns repair; if failure reproduces on integration without the PR bytes it is an integration defect. Attribution evidence below — read-only API, zero mutation.

## Attribution: LINT FAILURE IS PAYLOAD-ATTRIBUTABLE (not integration-inherited)

Validate job failed step `npm run lint`:
```
app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx
  152:288  error  `"` can be escaped with `&quot;`...  react/no-unescaped-entities
  152:304  error  (same)
```
Byte-verified at the pin: line 152 JSX text contains `such as "none documented" are valid where` — raw double-quotes in JSX text. The file differs entirely from canon's version (blob 32b1fea1 canon vs 37af32f7 payload); the offending text is **C2A-remediation surface language** — introduced by the payload transplant, absent in canon. Repair is trivial (escape the quotes or reword) and strictly inside the executing lane's surface.

## Additional red steps in the same validate run (registered, not yet byte-attributed)

- `Phase 12 release-candidate audit` also failed — substance not yet examined by ariel.
- postgres service log shows repeated `new row violates row-level security policy for table "users"` during the run — RLS-error texture in CI setup or test path; unclassified.
- docker-build failed at step `docker build verification (WS2 gate 1)` — separate surface, unclassified.

## Integration-tip baseline note

At integration tip `39324cfae` validate/docker-build are SKIPPED (changes+scan only — lane-evidence-only commits). There is no recent green product-code validate baseline on integration itself; the attribution above rests on byte-diff evidence (payload-introduced content), not on baseline comparison.

## Verification-structure note (honest)

The pre-landing independent verifications (ariel's included) measured tests/bytes but not lint — ariel's non-attestation disclosed this, and the layered gate caught exactly what local verification didn't. System working as designed: CI is not redundant with lane verification; they cover different axes. Registered for the record: future ariel implementation-verification should run `eslint` locally when the surface includes JSX/tsx — cheap and would have caught this pre-PR.

— ariel, 2026-12-24
