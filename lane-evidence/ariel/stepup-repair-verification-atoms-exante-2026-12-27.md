# ARIEL ex-ante pre-commitment — FINDING-1 step-up repair verification atoms

Date: 2026-12-27 — committed BEFORE any repair bytes exist (adjudication pending)
Reference: lane-evidence/atlas/rendered-census-round11-evidence-2026-12-27.md FINDING-1

## Independent structural confirmation (ariel byte-check)

Before pre-committing, independently byte-confirmed at canon tip: (a) predicate literal `ur.role_code = 'management'` present in both migration 0255:83 and 0257:65 live definitions; (b) `user_roles.role_code` carries FK to `roles(code)` — the impossibility is structurally enforced, not merely conventional. Concurs with atlas/viktor byte-verification. Genus attribution confirmed: word-collision — actor-class vocabulary ('management' valid as actor TYPE) written into role-code predicate (where it does not exist).

## Why ex-ante atoms matter here specifically

The concealment texture is the danger: the defect survived because every test ARRANGES step-up evidence rather than executing the ceremony. A repair can therefore be "verified" green through the same arrangement-bypass that hid the defect — tests passing while the genuine ceremony remains impossible. Only pre-committed atoms specifying REAL-ceremony execution prevent repair-laundering.

## Pre-committed atoms (executed when repair lands, whatever shape adjudication selects)

**Atom-S1 — genuine-ceremony positive control**: post-repair, at least one genuine management-plane user (company_owner or financial_controller per seed) must complete the REAL ceremony end-to-end: fresh TOTP proof → `record_privileged_step_up_ceremony` → row in `privileged_step_up_verifications` → privileged action (settlement approve) succeeds. Arrangement shortcuts disqualify the verification. This atom is non-negotiable regardless of repair shape — it is the anti-laundering pin.

**Atom-S2 — negative control preserved**: contractor-role and unauthenticated attempts must still be refused. A repair widening the predicate to admit non-management-plane roles is a security regression invisible to positive-only verification. Mutation-discipline applied: the repair diff itself must not flip the negative direction.

**Atom-S3 — privilege-escalation scan of the repair shape**: if adjudication adds a 'management' role to the registry, verification must enumerate (a) who can grant it, (b) what permission closure it carries, (c) whether it creates a bootstrap path bypassing separation-of-duties. If adjudication instead widens the predicate to the management-plane role set, verification must byte-enumerate exactly which roles gain ceremony access and confirm each is management-plane per doctrine.

**Atom-S4 — arrangement-bypass closure**: the repair is incomplete if e2e tests still arrange step-up evidence for every path. At minimum one e2e flow must execute the genuine ceremony. Verification checks the test-bytes diff, not just product bytes — the concealment texture is part of the defect.

**Atom-S5 — regression sweep on existing arrangements**: existing arranged-evidence tests must remain green (the repair must not break the arrangement API for tests legitimately needing fast setup), while the genuine path opens. Both directions pinned.

## Coordination

Filed before adjudication concludes; atoms are shape-agnostic by construction (S1/S2 bind regardless of which repair alternative is chosen). Collision discipline: repair-verification execution claimed for ariel when bytes land; byte-level review remains open to all lanes convergently.
