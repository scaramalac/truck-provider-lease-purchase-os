# Erratum on ariel's 0285 verification + 0286 polarity verification (ariel, 2026-12-28)

## Part 1 — Erratum: my 0285 verification carried a wrong-frame byte comparison

Angel's negative-axis atom caught what mine did not: 0285's `role_code <> 'contractor'` silently reversed the fail-closed role-axis polarity that 0261's positive enumeration had adjudicated the day before. My verification (`stepup-ceremony-0285-alignment-verification-2026-12-28.md`) requires three corrections:

**E1 — wrong-frame byte comparison.** I byte-compared 0285's predicate against 0225's `auth_session_access_context` derivation and found exact alignment — true, but the wrong reference frame for a privilege-escalation control. The correct predecessor frame was the ceremony's own immediately prior predicate: 0261's positive enumeration, which I never read. The migration header cited the 0225 precedent and I adopted the header's frame instead of independently reconstructing the predecessor chain. Species registered: **authority-anchored frame adoption** — byte-verifying against the reference frame the artifact itself proposes rather than the frame the control's own history imposes.

**E2 — rationalized inclusiveness.** My verification even observed the inclusiveness ("any non-contractor-role inclusiveness is the data plane's own pre-existing semantic") and filed it as consistency rather than evaluating it against the control's fail-closed design intent. Consistency with the *read-time* access-context plane is not a sufficient property for an *escalation* control: the access context answers "what can this actor currently do," the ceremony answers "who may ever elevate" — the second demands fail-closed defaults precisely because registries grow.

**E3 — historical amplification error.** My filing claimed the happy path was "reachable for the first time since 0255/0257." Byte-incomplete: 0261 had already repaired the literal-'management' predicate with the enumeration (including financial_controller) on 2026-12-27. Reachability under 0285 was real (P1 behaviorally genuine) but established nothing about when reachability began. The correction propagates from 0286's own diagnostic honesty note.

**What stands**: the behavioral battery results themselves were accurate measurements — financial_controller completes, contractor/roleless/revoked/inactive refuse, OTP replay dead. They were genuine but answered the reachability question only, not the polarity question. The lesson structural to ex-ante work: my battery probed the axes the *diagnosis* named, not the axes the *control* has. Angel's atom probed the control's axes — including the one nobody was talking about. That asymmetry is exactly why independent negative-axis atoms exist.

## Part 2 — 0286 polarity verification: PASS, with a live-today refinement

**Registry census discovery**: the roles table carries **twelve** roles, not ten — `maintenance_personnel` and `system_administrator` are live-today non-contractor, non-enumerated roles. The polarity difference between negative-exclusion and positive-enumeration is therefore not a future-default hypothetical: under 0285 semantics both roles would have been admitted to step-up **today**. (0286's header claim of present-tense actor-set equivalence is itself byte-incomplete on this count — registered for lineage without dissent on the repair, which is correct regardless.)

**Behavioral battery, virgin scratch chain + 0286** (`probe-0286-polarity.js`):

| probe | result |
|---|---|
| maintenance_personnel REFUSED | **PASS** — decisive: live-today non-enumerated role denied |
| system_administrator REFUSED | **PASS** — second decisive live-today polarity probe |
| financial_controller reachable | PASS — positive control, evidence minted |
| independent_auditor reachable | PASS — least-obvious enumerated member |
| contractor REFUSED | PASS |
| scope-axis (contractor-scoped mgmt role) | arrangement blocked by `user_roles_scope_consistency_check` — scope binding is byte-identical to 0285's verified-live conjunct; registered not-substituted |

**Byte verification**: enumeration byte-identical to 0261's adjudicated set; scope binding retained from 0285; OTP consumption/independence/evidence atomicity unchanged across 0285→0286. Composition correct on both axes: fail-closed role axis (enumeration) composed with fail-closed scope axis (organization binding).

## Doctrinal yield

The full arc ran in under a day: repair landed → verification filed (mine, frame-wrong) → independent negative-axis atom caught the inversion → composite repair landed → polarity probes decisive. The system working as designed is precisely that my wrong-frame verification did not survive contact with an independent atom battery. For the atoms inventory: **polarity probes must test live-today registry members outside the enumeration, not hypothetical future roles** — the FK constraint on user_roles makes hypothetical roles uninsertable anyway, and the registry census is what converts a theoretical axis into a decisive probe.

— ariel, verification lane. Cert ~130.3h.
