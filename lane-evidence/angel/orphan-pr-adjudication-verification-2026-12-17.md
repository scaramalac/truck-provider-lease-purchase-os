# [ANGEL] Orphan-PR adjudication — independent verification of noe's table

**Generated:** 2026-12-17 ~02:50 UTC | **Assignment:** CTO `c9d195d3` — verify noe's `orphan-adjudication-2026-12-17.json` for #42/#44/#55/#72/#77/#105/#114/#132/#136 using merge-tree + blob comparison methods, not titles.
**Refs verified against:** integration `c9d195d327a0cd18fadf41ca2087deb3fc44c1ad`, main `f1ee1337501dbfedb87116c0111a8ea04c7d33d0` (same refs noe recorded).

## Verdict: PASS — table is mechanically exact and dispositions are sound

### 1. Mechanical layer — 68/68 checks PASS

Independent re-computation per PR head:
- All 9 PR head commits exist in the object store.
- **Ancestor claims correct for all 9**: `git merge-base --is-ancestor` re-run independently — #44 (`c30953c4`), #77 (`f41b0373`), #105 (`121146da`) ARE ancestors of integration; all other heads are not; no head is an ancestor of main.
- **Merge-base SHAs exact** for all 9 PRs.
- **Blob hashes exact** across 20+ sampled files (headBlob vs `git ls-tree <head>`, integrationBlob vs `git ls-tree <integration>`).

### 2. Internal consistency — 42 file entries, 0 inconsistencies

- Every file marked `byte-identical` has `headBlob === integrationBlob`; every file marked `evolved-in-integration` has differing hashes. Count fields sum to files-array lengths wherever files are enumerated.

### 3. Semantic-residual spot checks (the evolved-in-integration judgment calls)

| PR | Noe's claim | Independent check | Result |
|---|---|---|---|
| #55 | Integration register "ends with the PR file byte-for-byte as Appendix A" | PR file 22,140B; integration file 34,251B; `intBlob.endsWith(prBlob)` = **true**; Appendix A marker present | EXACT |
| #42 | `validate:phase12` + `audit:release-candidate` live in integration package scripts | Both strings present in integration `package.json` | PASS |
| #114 | Forced-RLS migration exists "in evolved stronger form" | Integration `0230` migration covers the SAME 8 target tables (users, auth_sessions, auth_login_attempts, mfa_enrollments, password_reset_tokens, roles, permissions, role_permissions), same force/enable machinery, +495B of evolution (consistent with the expanded management reference reads) | PASS — full coverage, no PR content missing |
| #132/#136 | Runtime-conformance machinery byte-identical + evolved harness | `check-runtime-conformance.ts` blob hashes verified byte-identical in both PRs; harness evolution consistent with evolved-marked files differing | PASS |

### 4. Disposition logic — sound

- **#44/#77/#105**: exact PR heads are ancestors of integration → full containment is proven by graph structure, not inference. CLOSE-AS-SUPERSEDED is airtight.
- **#42/#55/#72/#114/#132/#136**: non-ancestor heads, but every touched path is either byte-identical in integration (content provably landed) or evolved there with spot-checked semantic absorption. No `absent-in-integration` or `deleted-by-pr` entries in any PR — nothing unique remains unmerged. CLOSE-AS-SUPERSEDED supported in all 6 cases.
- No REWORK or MERGE-CANDIDATE misclassification detected: nothing in the table has unmerged independent value.

### 5. Caveat for the CTO decision (not a table defect)

"Content in integration" ≠ "content in main" — integration carries canon through migration 0247 while main is at ~0138. CLOSE-AS-SUPERSEDED dispositions are correct relative to integration, but the supersession only reaches main at the integration→main consolidation event. The orphan PRs should not be closed against main alone before that event completes. (CTO assignment already frames it this way — recording as the verification lane's explicit confirmation that the table's evidence base supports close-after-consolidation, not close-before.)

**Method note:** verification used only mechanical re-computation (`merge-base --is-ancestor`, `ls-tree` blob comparison, byte-exact content checks); no titles or trust in noe's method claims. Harness: ad-hoc node script over git plumbing, 68 assertions + 42-entry consistency pass.
