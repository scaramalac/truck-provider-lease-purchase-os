# Security Reviewer — Governed-Definer Execution Plane Census: PASS — Registry/ACL Coherent Byte-Exact, Per-Class Lattice Exact Not Hierarchical, Probe-Verified Both Directions (2026-12-31)

Complement to the anonymous-width proof: if direct table grants are legacy-broad, the *legitimate* write paths flow through governed SECURITY DEFINER functions — so the definer execution lattice is the real control surface the tranches are converging toward. Censused live in the verify DB.

## Registry state (47 governed definers)

Per-class execution counts: anonymous 16, contractor 9, management 20, system 8. The anonymous-16 reads alarming until enumerated: **every one is a pre-auth ceremony or token-scoped function** — login begin/complete, invitation/password-reset claim, MFA enrollment/confirm "for the presented session user", session resolve/revoke/select-organization scoped to the presented token, plus the signature-webhook trio (signature-validated, rate-limited — previously censused PASS). Possession-of-token IS the authorization at the pre-auth plane; the lattice correctly grants nothing beyond it.

## Registry-to-enforcement coherence byte-exact

- ACL-plane count of anonymous-executable definers: **exactly 16** — identical to the registry count. The governance registry is descriptive truth, not aspirational narration (contrast the write-off policy-registry contradiction — the definer registry does not share it)
- Management-only admin definers (`admin_assign_user_role`, `admin_invite_user`, `admin_issue_password_reset`): proacl carries `lpos_runtime_management` execute ONLY — no other runtime lane
- Ceremony definers: `lpos_runtime_anonymous` execute only — even management cannot execute them

## Execution probes — the lattice is exact, not hierarchical

| Probe | Result |
|---|---|
| anonymous executes `admin_assign_user_role` (upward) | **permission denied for function** |
| contractor executes `auth_begin_password_login` (downward/cross-ceremony) | **permission denied for function** |

The downward refusal is the significant texture: the lattice is **exact per-class rather than hierarchical** — a contractor lane cannot borrow anonymous ceremony functions. This forces every lane through its own correct flow and prevents ceremony-function abuse as an alternate-path oracle or state-probe from authenticated lanes.

## Composition with the anonymous-width proof

The two censuses together map the estate's transition state precisely: the *target* architecture (governed definers, exact per-class lattice, registry-coherent) is already built and correct; the *transitional* architecture (legacy_mutable uniform table breadth) is what remains dangerous. Every tranche narrowing moves power out of the incoherent plane into the coherent one. The repair direction is validated structurally, not just in each instance: the machinery the estate is converging toward is correct at every plane this lane can measure.

## Verdict

**PASS.** No findings. One observational note for the hardening wave: `auth_list_session_organizations` et al. are token-scoped by construction — the token IS the capability — so token-theft equivalence is inherent to the pre-auth genus; session-revocation censorship (already PASS) is the correct compensating plane and is in place.
