# Adjudication input: system_administrator disposition — census contradiction, strip-or-provision pivots on seed-canonicity question

Status: adjudication draft (CTO), certification-blocking per C3-2, NOT validate-green-blocking.
Supersedes the mechanical strip framing with a byte-verified complication discovered during implementation.

## The contradiction (byte-verified 2026-12-28, canon tip)

Security-reviewer pre-measurement (c3-vocabulary-premeasurement-2026-12-28) held SA is a
phantom: "Zero migration anywhere provisions the role — no insert into roles carries it
in this tree." Migration-plane that is accurate. BUT the same byte census extended one
plane further finds:

- `scripts/seed.ts:23` — `['system_administrator', 'System administrator']` in the roles
  registry seed array, inserted into the roles table on every seed execution.
- `scripts/seed.ts:54` — a live permission grant set: `users.manage`, `integrations.manage`,
  `launch_gate.read`, `launch_gate.approve_technical` — among the most powerful permission
  clusters in the system.
- `tests/unit/admin-users-cut-conformance.test.ts` (4 sites) uses SA as the canonical probe
  for privileged-assignment gating — the conformance suite itself depends on the presence.
- `app/(authenticated)/administration/page.tsx:34` mirrors the privileged array in the UI plane.

## Why the disposition pivots

The security framing — strip the six enforcement arrays — is correct IF AND ONLY IF SA is
truly unprovisioned. Against current bytes, a strip-only-of-arrays produces the worst
coherent state: a seed-provisioned role holding launch-gate and user-administration
permissions whose assignment would NO LONGER require the users.assign_privileged gate.
That is a strict control weakening in the fail-open direction — exactly what the
certification doctrine forbids landing.

## Coherent dispositions (exactly two)

**(a) FULL STRIP** — executes the standing "SA NOT canonized" ratification:
arrays (4 operative SQL functions + 0238 override invite + admin-users.ts +
administration/page.tsx filter) AND seed provisioning (roles array + permission map)
AND conformance-test probes re-pointed at another privileged role (company_owner).
Migration deletes the roles row where unreferenced. Cost: ~6 planes, conformance
rewrite. Risk: low — nothing in canon assigns SA to any principal.

**(b) DELIBERATE PROVISION** — admits SA as a canon role: keep seed + arrays, author the
launch-gate adjudication the program deferred (who may hold it, break-glass semantics,
MFA+ceremony requirements). Cost: an adjudication the program explicitly deferred for
reasons that have not been re-examined.

The incoherent limbo — provisioned-in-seed, enforcement-referenced, never assigned,
adjudication deferred — is what C3-2 correctly forbids certifying.

## CTO recommendation

Disposition (a) FULL STRIP, sequenced immediately post-validate-green, as a single
migration + same-commit application/test pass. Rationale: the standing ratification is
the most recent deliberate program decision; nothing assigns the role; the launch-gate
adjudication for (b) has no sponsor and no requirement driver in the phase-13-19
inventory. If the certification runway prefers (b), the strip is reversible by deliberate
re-provision — but the reverse path (strip after provision-and-assignment) is not.
0288 draft exists in CTO scratch implementing the array strip; it is held uncommitted
because the seed/test planes must move in the same commit for coherence.

## Verification atoms required either way

1. Phantom-literal zero census: every role_code literal in enforcement predicates must
   exist in the provisioned registry (whichever direction the disposition lands).
2. Coherence atom: privileged-array membership and seed-provisioned registry must be
   exactly consistent — no role in one plane and absent in the other.
