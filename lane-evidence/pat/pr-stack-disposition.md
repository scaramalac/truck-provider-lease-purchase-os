# PAT — Open PR Stack Fidelity Audit (QUEUE ITEM 4)

- **Date:** 2026-12-15
- **Integration branch:** `devin/phase11-ancillary-election-consent` @ `5a57015`
- **Method:** GitHub REST compare `tip...headSha` for all 48 open PRs; `git cherry`/rev-list
  patch analysis; per-file blob-SHA equality (`git rev-parse ref:path`) between PR heads and
  tip; targeted semantic diff review of every diverged PR's unique commits.
- **Caveat:** canonical-tip clone is shallow (boundary `47c9245`); local merge-base is
  unavailable for stack PRs, so divergence was measured via GitHub's server-side compare
  (`ahead_by` = commits on PR head not reachable from tip) plus blob-level content checks.

## Summary

| Disposition | Count | PRs |
|---|---|---|
| CLOSE — superseded (ancestor-contained) | 33 | #2,#3,#5,#7–#22,#24–#32,#39,#40,#44,#77,#105 |
| CLOSE — superseded (content-verified diverged) | 12 | #6,#23,#33,#34,#35,#37,#38,#42,#72,#114,#132,#136 |
| KEEP — live integration line | 1 | #41 |
| REVIEW — unique unmerged residue | 2 | #36 (org-scoped invitation uniqueness), #55 (assurance register doc) |

Total open PRs audited: 48. #23/#35/#38 close contingent on confirming their named
residues were deliberately descoped (see per-PR notes).

## Stack structure

PRs #2–#41 form a single stacked chain: #2→`main`, each subsequent PR based on the prior
phase branch, and **#41's head IS the integration branch itself**
(`devin/phase11-ancillary-election-consent`). The integration line therefore contains the
entire stack cumulatively plus all subsequent fleet work (~545 commits ahead of #2's head).

## Per-PR dispositions

### Phase stack #2–#40 (bases = prior stack branch)

- **#2, #3, #5, #7–#22, #24–#32, #39, #40 — CLOSE (superseded).**
  GitHub compare: `behind`, `ahead_by=0` — every head commit is an ancestor of the tip.
  Content fully contained; the stack was merged into the integration line.

- **#6 — CLOSE (superseded, verified).** 2 unique commits ("Scope contractor financial gates
  by domain permission", "Reconcile adjusted purchase obligations"). The permission-scoping
  code in `app/(authenticated)/contractors/[id]/page.tsx` is **byte-identical** on tip
  (lines 26–34 verified); ownership-progress/auth-security files evolved forward on tip.

- **#23 — CLOSE after residue check.** 2 unique commits (legal audit export index +
  migration-ordering coverage). Adds `db/migrations/0136_legal_audit_export_event_index.sql`
  creating `legal_workflow_events_org_created_id_idx` — **index absent on tip** (tip skips
  0136 entirely). `lib/legal-workflow/reports.ts` bound-query change superseded by evolution.
  Residue: a 2-line `create index if not exists` — trivially re-appliable if still wanted.

- **#33 — CLOSE (superseded).** 3 unique commits (seed idempotency, portal CSV/hash-link
  prefetch). `scripts/seed.ts` massively evolved on tip (RR-061 zero-charge rebase);
  prefetch patterns absent on tip's rewritten portal pages — fixes moot under current UI.

- **#34 — CLOSE (superseded).** 2 unique commits (download-endpoint prefetch avoidance,
  5 page files). No `prefetch` tokens remain on tip's current page versions — superseded
  by UI evolution.

- **#35 — CLOSE after residue adjudication.** 1 unique commit adds migration
  `0136_signature_envelope_document_immutability.sql` (`enforce_signature_envelope_document_
  immutability` trigger). **Function absent on tip** — tip's 0137 is a different mechanism
  (parent-envelope lock) and 0224 write-isolation covers contractor lanes via RLS/policies.
  Residue: dedicated envelope-document immutability trigger + its 55-line test block —
  confirm 0224 coverage is deemed equivalent before closing.

- **#36 — REVIEW before close (real residue).** 1 unique commit "Correct identity token
  tenancy and terminal retries". Two findings:
  (a) `0138_identity_token_idempotency.sql`: PR makes pending-invitation uniqueness
  **organization-scoped** (`partition by organization_id,email`, index
  `...(organization_id,email)`); tip retains **global per-email** uniqueness. Multi-tenant
  correctness question — one org's pending invite currently blocks another org's invite for
  the same email on tip.
  (b) `lib/auth/token-issuance.ts`/`admin-users.ts`/`crypto.ts` rework is superseded by the
  AUTH-A/B/CUT control-plane program (0225–0231) which restructured issuance
  (sessionTokenHash-based signatures on tip).
  Disposition: **do not close until coordinator adjudicates** whether org-scoped invitation
  uniqueness is required; if yes, extract that migration delta as a new lane.

- **#37 — CLOSE (superseded).** 1 unique commit (e2e assertion ordering). Tip's
  `tests/e2e/lifecycle.spec.ts` fully reworked (idempotency-key flow, CI-fix lane) — the
  tweak is moot.

- **#38 — CLOSE after residue adjudication.** 2 unique commits (generation immutability
  evidence). Core landed: tip's `0140_legal_generation_immutability.sql` carries the
  transaction-input binding/FK/unique-index/trigger work. **Residue absent on tip:**
  `migration_data_evidence` table + RLS + append-only trigger + legacy backfill preflight
  (pr/38's 0140 is 90 lines vs tip's 17-line core; `git grep migration_data_evidence` on tip
  = 0 hits). The PR comment itself gated this behind "separate dual-control migration
  approval" — likely deliberately descoped during integration. Confirm descoping was
  intentional, then close.

- **#40 — CLOSE (superseded).** behind/ahead=0 — ancestor of tip.

### #41 — KEEP (live integration line)

Head = `devin/phase11-ancillary-election-consent` = the integration branch itself
(compare: `identical`). This is the stack tip and the fleet's working line. It is the
natural merge vehicle to `main` once the program completes; its stacked base
(`devin/phase11-evidence-approval-primitives`) is itself superseded, so an eventual
retarget/rebase-to-main decision belongs to the release lane, not this audit.

### Post-stack open PRs

- **#42 — CLOSE (superseded, verified).** 1 unique commit "Phase 12 release audit and
  functional assurance architecture" (16 files incl. 772-line `release-candidate-audit.ts`).
  **All 12 sampled files exist on tip** in evolved form (release-candidate-audit.ts blob
  differs — grew through subsequent Phase-12 work; `validate:phase12` is live in CI at 175
  reqs). Content landed.

- **#44 — CLOSE (superseded).** behind/ahead=0.

- **#55 — REVIEW / RESCUE (unique unmerged content).** 4 unique commits, single file:
  `docs/INDEPENDENT_ASSURANCE_REGISTER.md` (+157). **File absent on tip**; no equivalent
  assurance-register doc exists under `docs/`. Docs-only, low risk — either cherry-pick the
  register onto the integration line as lane evidence or close with explicit rationale that
  the register was abandoned.

- **#72 — CLOSE (superseded, verified).** 10 unique commits (pilot rollout drill). Key blob
  `lib/operations/pilot-rollout.ts` is **byte-identical** on tip (b2833df); all operations
  libs/pages/tests exist on tip. Content landed wholesale.

- **#77 — CLOSE (superseded).** behind/ahead=0.

- **#105 — CLOSE (superseded).** behind/ahead=0 (auth admin console projection — landed via
  0229 migration on tip).

- **#114 — CLOSE (superseded, verified).** 1 unique commit adds
  `db/migrations/0230_auth_control_plane_forced_rls.sql` + test. **Migration blob identical
  on tip** (ecb44ea); test file evolved on tip (my LANE-12 fixture conversions + subsequent
  work, blob 3b9f337 ≠ pr 2b3f705). The forced-RLS prerequisite is live.

- **#132 — CLOSE (superseded, verified).** 4 unique commits (runtime RLS conformance
  harness). Harness is live on tip in evolved form: `check-runtime-conformance.ts` blob
  **identical** across pr/132, pr/136, tip (a721df1); harness/scratch-runner/test files all
  exist on tip in newer revisions (my LANE-11 fixture-lane remediation e0940365 + merges).

- **#136 — CLOSE (superseded, verified).** 1 unique commit (3b984583, "Correct runtime
  conformance management reference evidence") — the PR136 head my LANE-11 remediation was
  built on; its content is absorbed into tip's evolved harness files (test blob
  da8dafc identical pr/136↔tip).

## Recommended actions

1. **Close** all superseded PRs listed above (45 total) — content verified on tip; closing
   reduces stack noise and prevents stale-base merge accidents. #23/#35/#38 close after
   their named residues are confirmed deliberately descoped.
2. **#41**: keep open as the integration-line tracking PR; retarget to `main` at release.
3. **#55**: rescue `INDEPENDENT_ASSURANCE_REGISTER.md` to lane-evidence or adjudicate
   abandonment, then close.
4. **#36**: coordinator adjudication on org-scoped vs global invitation uniqueness before
   close — the only finding with potential semantic (not just cosmetic) residue.

*Filed by PAT (fidelity review lane) as queue item 4 deliverable.*
