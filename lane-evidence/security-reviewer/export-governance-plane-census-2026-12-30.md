# Security Reviewer — Controlled-Export Governance Plane Census (2026-12-30)

**Verdict: PASS — three-dimensional anti-exfiltration enforcement, fail-closed, server-measured scope, honestly-documented residual. Zero new registrations.**

## The enforcement architecture (`lib/export-governance.ts`)

Three independent dimensions per export:

1. **Grain-forbidden — the boundary that matters most**: contractors hold NO organization-grain export capability at all. Not a cap of zero — the cap is *undefined* for that cell, and the evaluation order checks it first with `grain_forbidden`. Org-width exfiltration is structurally impossible for the contractor class at the governance plane (compounding the RLS-plane width restrictions — depth, not single-point)
2. **Scope caps per grain**: management caps generous-but-bounded (250k org-grain) so a single export can't carry the full dataset without review signal; contractor caps an order tighter
3. **Rate limits per class**: contractor 12/hour, management 60/hour — counted through the governed definer `controlled_export_rate_count_scoped` on the actor's own request-runtime credential, returning **cardinality only**, so contractors — denied SELECT on audit history by policy — are enforced exactly as management. Correct minimization: the enforcement read discloses a count, never audit content

## Integrity properties verified at call sites

- **rowCount is server-measured everywhere**: census of all 8 enforcement call sites — `rows.rows.length` / `documents.rows.length` post-query, or hardcoded 1 for record-grain. No caller-supplied scope anywhere: the scope cap cannot be understated by request manipulation. The one measurement that would have been attacker-influenceable is structurally immune
- **Guard-before-generation ordering**: guard executes before byte generation (profitability-pdf carries the doctrine in-comment: "a rejected export is never generated") — no generate-then-reject window, no partial-artifact leakage
- **Fail-closed symmetry**: rejection produces no export-evidence event AND no artifact; successful exports produce both evidence (with sha256 content fingerprint) and artifact — the evidence trail is exactly the set of served bytes
- Bonus depth at the intelligence-export surface: profitability-pdf requires BOTH `finance.profitability.read` AND `reports.export_scoped` — read permission and export permission separated, plus a 256KB request-payload cap

## Honestly-documented residual (in-code, correct severity)

The concurrency note is documented in the module header: simultaneous requests can both pass the guard before either records evidence — a TOCTOU window on rate-counting. Severity assessment concurs with the estate's own "documented synthetic-control limitation, not a bypass": the race widens a rate window marginally (bounded by concurrent-request fan-out), the evidence trail still records every served export (the audit plane is unaffected — enforcement is rate-friction, not evidence-suppression), and rate limits are abuse-friction rather than hard authorization boundaries. Registered as accepted-residual, correctly labeled, no action.

## Program texture

This plane exemplifies the estate's best pattern: enforcement machinery + evidence machinery + honest limitation documentation in one module, with the minimization primitive (cardinality-not-content) making enforcement equally applicable across asymmetrically-privileged actor classes. The adversarially-critical cell (contractor × organization-grain) is the most strongly closed one.
