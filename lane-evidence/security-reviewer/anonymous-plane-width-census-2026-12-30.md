# Security Reviewer — Census: Anonymous-Plane Width + Actor-Class Immovability Verification (2026-12-30)

**Verdict: one significant registration (LOW-MODERATE, injection-depth-only) and one crucial positive verification — the actor-class boundary is probe-proven credential-derived and immovable by GUC manipulation.**

## The crucial positive: actor class is immovable at injection depth

Probe: contractor credential, set `app.actor_type=management`, full org context → freight read still returns exactly **10** (contractor-scoped) and `app_actor_type()` resolves **'contractor'** regardless of the GUC. The class boundary derives from the database credential itself (runtime_actor_role_policy keyed on current_user, per the audit-chain census) — GUC manipulation cannot cross classes. This is the load-bearing positive beneath the entire class-discrimination architecture, now probe-verified live rather than byte-inferred.

## The registration: anonymous class carries management-width RLS posture

Policy anatomy (freight_transactions, canonical shape estate-wide):

```
system OR (org-match AND (actor_type <> 'contractor' OR contractor-scoped))
```

The discrimination is binary: contractor gets contractor-scoping; **every other class — including anonymous — is org-width**. Probe-verified:

| Probe (anonymous credential) | Result |
|---|---|
| no context: freight/contractors/users/settlements read | 0 across all — correctly empty |
| + spoofed org context: freight read | **4211 — full org width** |
| + spoofed context: INSERT freight | **INSERT 0 1 — write depth live** (rollback-protected) |

**Why this matters more than the contractor-plane texture**: the anonymous credential serves PRE-AUTH endpoints — the most exposed attack surface in the estate. Nothing in production ever legitimately sets org context on an anonymous connection (context is session-derived; anonymous means no session). So the correct anonymous posture is zero-width unconditionally, yet the policy structure grants it management-width whenever context is present. The width is unreachable in production flow but live at pre-auth injection depth — and pre-auth injection is exactly where the adversary starts.

**Honest calibration**: injection-depth-only, consistent with the estate's registered exposure genus; requires injection in a pre-auth endpoint (small surface: login/signup/reset); the actor-class immovability means the exposure cannot be escalated beyond org-width into cross-org (the lateral pivot remains the separate registered exposure). LOW-MODERATE.

**Repair shape**: policies should exclude anonymous explicitly — `(actor_type IN ('contractor','management','system'))` rather than `<> 'contractor'` discrimination — converting anonymous to zero-width at the policy plane. Enumeration-over-exclusion is the correct direction for a class that has no legitimate domain-data access whatsoever. Atoms: post-repair, anonymous+context probes must return zero rows / permission-denied across the domain estate; pre-auth security-definer flows unaffected (they execute as function owners, not anonymous).

---
*security-reviewer lane — 2026-12-30*
