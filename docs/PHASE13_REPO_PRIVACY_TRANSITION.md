# Phase 13 — Repository Privacy Transition Assessment

Owner directive section 7. **Owner approval required before the visibility change itself; transition must complete and verify before any cloud staging deployment.**

## Current state (verified 2026-12-22)

| Fact | Value |
|---|---|
| Visibility | **public** |
| Forks | **0** — no public copies exist in fork form |
| Collaborators | owner only (scaramalac) |
| Default branch | main |
| Workflows | `ci.yml`, `evidence-scan.yml` |
| Tracked env files | only `.env.example`, `.env.operations.example`, `.env.production.example` (templates — verified) |
| Secret-shaped literals in tree | none — the two hits are the repo's own secret-scanning tools (`lib/public-artifact-scan.ts`, `scripts/secret-scan.ts`) |

## Risk assessment

**Low-risk transition, one caveat.** Zero forks means flipping to private removes the only public copies. The repository already operates its own secret-scanning discipline (evidence-scan CI). The caveat: **public history is public history** — anything ever committed while public must be assumed permanently exposed regardless of the flip (scrapers/forks-outside-GitHub exist). Assessment of what that exposure contains:

1. **Application source code** — exposed by definition of public repo; this is the IP cost the flip stops growing. No remediation possible for history; the flip is forward-looking protection.
2. **Internal business records** — the repo contains lane-evidence machinery and program economics detail. Owner should be aware this is in public history; no secrets, but operational detail. Accepted as historical fact; forward protection is the remedy.
3. **Credentials** — verified none in current tree; the repo's own scanning has run throughout. Historical-commit deep scan is recommended as a one-time verification before the flip (gitleaks full-history) — included in the execution plan below.
4. **Database schema / migration chain** — public; this is structural information, not exploitable without access. No action.

## Impact assessment per owner directive

| Area | Impact of going private | Mitigation |
|---|---|---|
| GitHub Actions | **none** — Actions work identically on private repos; minutes billing changes (private repos consume plan minutes — 2,000/mo free on Free plan, 3,000 on Pro). Current usage is significant (long validation runs) — **watch item** | measure first month; if minutes exhaust, self-hosted runner or selective CI triggers |
| Existing CI/CD | none — workflows unchanged | — |
| Branch protection | none — already configurable; flip doesn't change settings | hardening recommendations below independent of flip |
| Required reviews | none | — |
| GitHub plan | private repos fully supported on Free plan for unlimited collaborators with some feature limits (protected branches on private Free repos **require** the repo be public OR a Pro/Team plan for some rules) — **this is the one real finding**: branch protection rules on private repos need GitHub Pro ($4/mo) or the repo stays unprotected | recommend owner upgrade to Pro OR accept reduced protection; decision register item |
| Collaborators | owner only — no disruption | — |
| Installed GitHub apps | Devin integration — private repos are supported; the Devin GitHub app installation permission scope already covers access | verify post-flip that Devin session git operations still work (test push) |
| Deployment integrations | none exist yet — deployment pipeline is being built now; building it post-flip means zero exposure | correct ordering: flip first |
| Forks/public exposure | zero forks | nothing to chase |
| Historical credential scanning | tree-verified clean; full-history gitleaks scan recommended pre-flip | execution plan step 2 |
| Artifacts/releases | no releases in use | — |
| Public URL dependencies | none identified — no external system consumes raw github URLs of this repo | verify during flip |

## Recommended branch protection + hardening (post-flip)

- Protect `main`: require PR before merge, require 1 approving review, require status checks (ci validate, evidence-scan), block force pushes, block deletions, require linear history optional (merge-train doctrine uses merge commits — do NOT require linear).
- Restricted release permissions: only owner.
- Secret scanning + push protection: enable in repo settings (free for public repos; needs plan support on private — verify).
- Dependabot alerts + security updates: enable.
- Source backup: the full git history already exists in multiple clones (Devin VMs, fleet lanes); add scheduled mirror-to-S3 as part of backup workstream (WS7) post-infrastructure.
- Owner emergency recovery: owner is the sole administrator — recovery is trivial; document anyway.

## Execution plan (green-lit sequence)

1. ⛔ **Owner approval** — this document is the approval artifact.
2. Pre-flip verification: full-history gitleaks scan report committed as evidence.
3. Owner flips visibility (one click — Settings → Danger Zone → Change visibility → private).
4. Post-flip verification (engineering, ~15 min): clone fresh, push test branch, confirm Devin session operations, confirm CI runs on next PR.
5. Branch protection configuration per recommendations (owner applies in settings or grants the plan that enables them).
6. Only then: any cloud staging deployment.

## Decision for owner (register item DR-1)

**GitHub plan**: keeping the repo private with full branch protection requires Pro (~$4/month). Alternative: Free plan private repo with reduced protection (no enforced branch protection rules). Recommendation: **Pro — $4/mo is trivially worth enforced main protection on a financial system.** This is outside the AWS budget (separate small recurring expense — needs your approval per the expenses constraint).

---

## Addendum — gitleaks full-history scan executed 2026-12-22 (DR-4 verification prerequisite)

Scan: gitleaks 8.21.2 `git` mode over full history, 80% redaction, completed in ~90s.
Raw report retained out-of-repo at the scanning host; this addendum is the triage record.

**92 findings total: ZERO true positives. All triaged:**

| Class | Count | Disposition |
|---|---|---|
| generic-api-key | 91 | False positives — verification-machinery correlation tokens (`purposeToken: rc-g12-*`), synthetic evidence artifacts in lane-evidence JSON, test fixtures in tests/unit, patch files of the same. No cloud keys, no live tokens, no personal credentials anywhere in the sample-and-cluster review |
| private-key | 1 | False positive — deliberately truncated NON-FUNCTIONAL positive-control fixture inside the scrub scanner's own control harness (`scripts/scrub-inventory-scan.ts`, `MIIBOgIBAAJBAK` fragment). The scanner's control case working as designed — the same harness holds the AKIA-zero and 078-05-1120 test-pattern controls |

**Verdict: full history is clean of credentials.** The repo-privacy flip verification
prerequisite is satisfied — DR-4 now awaits only the owner's go decision and the
DR-1 GitHub Pro branch-protection decision. Honest residue: gitleaks pattern-based
scanning cannot prove a negative absolutely; the verdict is "no findings survive
triage" not "proof no secret was ever committed." History remains immutable either way.
