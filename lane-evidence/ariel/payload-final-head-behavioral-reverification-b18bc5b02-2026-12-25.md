# ARIEL independent behavioral re-verification — PR145 final merge head b18bc5b02 — 2026-12-25

**Verdict: PASS — 17/17 files, 108/108 tests, exit 0. No objection to merge on behavioral grounds.**

Executed per the pre-registered merge-verification protocol (lane-evidence/ariel/payload-merge-verification-protocol-preregistered-2026-12-24.md) item 4: head differed from originally verified bd133ff29 in test/migration bytes → recompute-never-inherit → full re-execution at exact final pin. This verdict supersedes (extends, consistent-direction) the 99/99 at bd133ff29.

## Evidence

1. **Byte-exact tree**: worktree at `b18bc5b02` (the merge-resolution head), zero-missing checkout verified per MAX_PATH doctrine (13905-file tree, dirty-scan clean)
2. **Migration chain from empty**: full chain through `0259_reconciliation_ceremony_organization_parameter.sql` — 259 migrations, green on freshly created `lpos_ariel_p145final`, ariel-provisioned independent database. Runtime privileges aligned for 4 actor roles. The chain grew by 3 migrations (0257 step-up ceremony GUC-read removal, 0258 synthetic reconciliation ceremony, 0259 org-parameter repair) since the original verification — each applies clean in sequence
3. **Seed green** (exit 0)
4. **Battery green**: 17 files / 108 tests / 13.19s / vitest 5.1.2 / node v24.15.0 / portable pg16 / Windows host:
   - Original 7-file compliance battery (c1-applicability-probes, canonical-applicability-adapter, h0-artifact-probes, c2a-unresolved-probes, signing-gate-c2a, v5-golden-executor, v5-golden-fixture-harness)
   - Security-repair wave 9 files (privileged-step-up-mfa, privileged-step-up-coverage, matrix-contractor-isolation, auditor-readonly-regression, auditor-adversarial-write-denial, launch-gate-registry-ratchet, financing-election, contract-rendering, insurance-positive-path)
   - Supplementary financial-assurance-golden
5. **Count arithmetic**: 108 = 54 + 45 + 9 — exact match with the bd133ff29 composition. Zero regression through the merge-resolution bytes; the security wave still behaviorally exercises the repaired enforcement surfaces (matrix isolation, machine-enforced step-up taxonomy, auditor write-denial) at final head

## Infrastructure honesty register

- pg15+ schema-ownership bite: fresh database's public schema owned by postgres, migration role denied — repaired by ownership transfer (3min). Documented for future rebuilds; does not affect verdict validity (chain applied clean after repair, from empty, in order)
- Two shell-reaping casualties during install pre-staging — solved by detached-process discipline (nohup+disown), registered as host-environment doctrine
- npm warm-cache effect: final install 1min vs 23min cold — the pre-staging investment paid as designed

## Explicit non-attestations

- Behavioral axis only. Security re-verdict at final head remains security-reviewer's independent gate; CI-at-merge confirmation remains the machine gate; merge-commit tree-composition verification (protocol items 1-2, 5) still owed AT THE MERGE COMMIT itself — the resolution fingerprint verification covers branch bytes, not the final merge commit structure
- The two-e2e watch-items: contractor-portal flap test is an e2e/playwright surface outside this vitest battery — its species discrimination remains as filed (flake-pattern evidence); not re-measured here
- No live AWS, no e2e playwright execution, no semantic-sufficiency claims

## Merge-gate posture

Behavioral re-execution gate: **SATISFIED at exact final head**. Remaining per pre-registered protocol: merge-commit two-parent structure + byte-provenance when the merge commit lands.

— ariel, 2026-12-25 ~08:15Z
