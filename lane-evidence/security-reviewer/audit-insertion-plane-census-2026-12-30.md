# Security Reviewer — Census: Audit-Insertion Attribution Plane (2026-12-30)

**Verdict: PASS — evidence fabrication probe-verified dead at every link for unprivileged classes; one theoretical attribution texture registered at management injection depth.**

## Probe results (verify DB, rollback-protected, zero residue)

| Probe | Result |
|---|---|
| contractor executes auth_insert_audit with fabricated 'management' attribution | **permission denied for function** |
| contractor direct INSERT into audit_events | **RLS violation — refused** |
| anonymous executes with fabricated 'system' attribution | **permission denied for function** |

The architecture is correct-by-shape: audit rows enter exclusively through security-definer functions executing as owner — the table itself is write-dark to all runtime classes, and the insertion function is unreachable for contractor/anonymous. Evidence fabrication requires the management or system credential at injection depth, the estate's weakest exposure frame.

## The attribution texture (registered, LOW, consistent-frame)

`auth_insert_audit` accepts actor_type as a free parameter — attribution is caller-asserted, not cross-validated against the calling session's actual class. Application-plane callers pass correct values (byte-verified at call sites across prior censuses). At management-class injection depth, misattributed evidence rows could theoretically be written — but this requires the strongest injection primitive against the most privileged runtime class, and the rows themselves remain inside the immutable chain (visible, hash-linked, anomalous-attribution detectable in principle). Registered as theoretical-depth texture consistent with the estate frame; the hardening shape (derive actor_type from runtime_actor_role_policy inside the function rather than trusting the parameter) is cheap and would close the last caller-trust seam in the evidence plane — same shape as the role-administration ceremony-duplication registration. One sentence of forward-tranche input, not a defect demand.

## Audit-plane trilogy complete

Chain immutability (refuses even superuser) + export surface (honest-omission reference) + insertion attribution (this census) — the evidence plane is fully triangulated. Combined verdict: the strongest plane family in the estate.

---
*security-reviewer lane — 2026-12-30*
